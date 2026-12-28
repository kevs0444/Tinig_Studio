"use client";

import {
  concatenateFloat32Chunks,
  resampleMonoLinear,
  trimPcmSilence,
} from "./ttsChunker";
import { base64ToUint8Array, encodeFloat32PcmToWav } from "./wavUtils";

export interface StitchChunkInput {
  audioBase64: string;
  mimeType: string;
  pauseAfterMs: number;
}

export interface StitchedAudioResult {
  mp3Url: string;
  wavUrl: string | null;
  mimeType: "audio/mpeg" | "audio/wav";
  durationSeconds: number;
  sampleRate: number;
  bitrateKbps: number;
  byteLength: number;
  wavByteLength: number;
  peaks: number[];
}

function extractMonoPeaks(pcm: Float32Array, barCount = 92): number[] {
  if (pcm.length === 0) return Array.from({ length: barCount }, () => 0.14);
  const blockSize = Math.max(1, Math.floor(pcm.length / barCount));
  const raw: number[] = [];
  for (let i = 0; i < barCount; i += 1) {
    const start = i * blockSize;
    const end = Math.min(pcm.length, start + blockSize);
    const stride = Math.max(1, Math.floor((end - start) / 64));
    let maxAbs = 0;
    for (let j = start; j < end; j += stride) {
      const a = Math.abs(pcm[j]);
      if (a > maxAbs) maxAbs = a;
    }
    raw.push(maxAbs);
  }
  const peakMax = Math.max(0.05, ...raw);
  return raw.map((v) => Math.round(Math.max(0.08, Math.min(1, v / peakMax)) * 1000) / 1000);
}

function mixToMono(audioBuffer: AudioBuffer): Float32Array {
  const numChannels = audioBuffer.numberOfChannels;
  if (numChannels <= 1) {
    return audioBuffer.getChannelData(0).slice();
  }
  const length = audioBuffer.length;
  const mono = new Float32Array(length);
  for (let ch = 0; ch < numChannels; ch += 1) {
    const data = audioBuffer.getChannelData(ch);
    for (let i = 0; i < length; i += 1) {
      mono[i] += data[i];
    }
  }
  const inv = 1 / numChannels;
  for (let i = 0; i < length; i += 1) {
    mono[i] *= inv;
  }
  return mono;
}

/**
 * Decodes multiple MP3/WAV narration chunks in the browser, trims encoder priming
 * silence, stitches them with natural pause gaps and click-free fades, and encodes
 * a single downloadable MP3 (with automatic WAV fallback if MP3 encoding fails).
 */
export async function stitchAudioChunks(
  chunks: StitchChunkInput[]
): Promise<StitchedAudioResult> {
  if (chunks.length === 0) {
    throw new Error("No audio chunks to combine.");
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error("Combining multi-part narration requires Web Audio API support.");
  }

  const audioCtx = new AudioCtx();
  try {
    const decodedItems: Array<{
      pcm: Float32Array;
      sampleRate: number;
      pauseAfterMs: number;
    }> = [];

    for (const chunk of chunks) {
      const bytes = base64ToUint8Array(chunk.audioBase64);
      const copy = new Uint8Array(bytes.byteLength);
      copy.set(bytes);
      const decoded = await audioCtx.decodeAudioData(copy.buffer);
      const mono = mixToMono(decoded);
      const trimmed = trimPcmSilence(mono, decoded.sampleRate);
      decodedItems.push({
        pcm: trimmed.length > 0 ? trimmed : mono,
        sampleRate: decoded.sampleRate,
        pauseAfterMs: chunk.pauseAfterMs,
      });
    }

    // Use highest sample rate across chunks (e.g. 44100 if ElevenLabs fallback joined Gemini 24000)
    const targetSampleRate = decodedItems.reduce(
      (max, item) => Math.max(max, item.sampleRate),
      24000
    );

    const alignedChunks = decodedItems.map((item) => ({
      pcm:
        item.sampleRate === targetSampleRate
          ? item.pcm
          : resampleMonoLinear(item.pcm, item.sampleRate, targetSampleRate),
      pauseAfterMs: item.pauseAfterMs,
    }));

    const combined = concatenateFloat32Chunks(alignedChunks, targetSampleRate);
    if (combined.length === 0) {
      throw new Error("Combined narration audio was empty.");
    }

    const durationSeconds = Math.round((combined.length / targetSampleRate) * 100) / 100;
    const peaks = extractMonoPeaks(combined, 92);
    const wavBytes = encodeFloat32PcmToWav([combined], targetSampleRate);
    const wavCopy = new Uint8Array(wavBytes.byteLength);
    wavCopy.set(wavBytes);
    const wavBlob = new Blob([wavCopy], { type: "audio/wav" });
    const wavUrl = URL.createObjectURL(wavBlob);

    try {
      const { encodeWavToMp3 } = await import("./mp3Encoder");
      const encoded = encodeWavToMp3(wavBytes, 128, { broadcastWarmth: false });
      const mp3Copy = new Uint8Array(encoded.mp3Bytes.byteLength);
      mp3Copy.set(encoded.mp3Bytes);
      const mp3Blob = new Blob([mp3Copy], { type: "audio/mpeg" });
      return {
        mp3Url: URL.createObjectURL(mp3Blob),
        wavUrl,
        mimeType: "audio/mpeg",
        durationSeconds,
        sampleRate: targetSampleRate,
        bitrateKbps: encoded.bitrateKbps,
        byteLength: encoded.mp3Bytes.byteLength,
        wavByteLength: wavBytes.byteLength,
        peaks,
      };
    } catch {
      // Fallback: serve clean stitched WAV directly so download still works
      return {
        mp3Url: wavUrl,
        wavUrl,
        mimeType: "audio/wav",
        durationSeconds,
        sampleRate: targetSampleRate,
        bitrateKbps: Math.round((targetSampleRate * 16) / 1000),
        byteLength: wavBytes.byteLength,
        wavByteLength: wavBytes.byteLength,
        peaks,
      };
    }
  } finally {
    await audioCtx.close().catch(() => {});
  }
}
