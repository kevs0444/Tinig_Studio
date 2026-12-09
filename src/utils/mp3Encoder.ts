import { Mp3Encoder } from "@breezystack/lamejs";
import { applyBroadcastWarmth } from "./vocalProcessor";
import { extractWavPeaks, parseWavHeader } from "./wavUtils";

export interface EncodedMp3Result {
  mp3Bytes: Uint8Array;
  sampleRate: number;
  channels: number;
  bitrateKbps: number;
  durationSeconds: number;
  peaks: number[];
}

export interface Mp3EncodeOptions {
  broadcastWarmth?: boolean;
}

function extractPcm16Peaks(pcm: Int16Array, barCount = 92): number[] {
  if (pcm.length === 0) return Array.from({ length: barCount }, () => 0.14);
  const blockSize = Math.max(1, Math.floor(pcm.length / barCount));
  const peaks: number[] = [];
  for (let i = 0; i < barCount; i += 1) {
    const start = i * blockSize;
    const end = Math.min(pcm.length, start + blockSize);
    let maxAbs = 0;
    for (let j = start; j < end; j += 1) {
      const v = Math.abs(pcm[j] / 32768);
      if (v > maxAbs) maxAbs = v;
    }
    peaks.push(Math.max(0.08, Math.min(1, Number(maxAbs.toFixed(3)))));
  }
  return peaks;
}

export function encodeWavToMp3(
  wavBytes: Uint8Array,
  bitrateKbps = 128,
  options: Mp3EncodeOptions = {}
): EncodedMp3Result {
  const { sampleRate, channels, dataOffset, dataLength, durationSeconds } =
    parseWavHeader(wavBytes);
  let peaks = extractWavPeaks(wavBytes, 92);

  const safeChannels = channels === 2 ? 2 : 1;
  const view = new DataView(
    wavBytes.buffer,
    wavBytes.byteOffset,
    wavBytes.byteLength
  );

  const totalFrames = Math.floor(dataLength / (2 * safeChannels));
  let left = new Int16Array(totalFrames);
  let right = safeChannels === 2 ? new Int16Array(totalFrames) : undefined;

  for (let i = 0; i < totalFrames; i++) {
    const frameByteOffset = dataOffset + i * 2 * safeChannels;
    if (frameByteOffset + 2 > wavBytes.length) break;
    left[i] = view.getInt16(frameByteOffset, true);
    if (right && frameByteOffset + 4 <= wavBytes.length) {
      right[i] = view.getInt16(frameByteOffset + 2, true);
    }
  }

  if (options.broadcastWarmth) {
    left = applyBroadcastWarmth(left, sampleRate);
    if (right) {
      right = applyBroadcastWarmth(right, sampleRate);
    }
    peaks = extractPcm16Peaks(left, 92);
  }

  const encoder = new Mp3Encoder(safeChannels, sampleRate, bitrateKbps);
  const chunkSize = 1152;
  const chunks: Uint8Array[] = [];
  let totalMp3Bytes = 0;

  for (let i = 0; i < totalFrames; i += chunkSize) {
    const end = Math.min(totalFrames, i + chunkSize);
    const leftChunk = left.subarray(i, end);
    const mp3buf = right
      ? encoder.encodeBuffer(leftChunk, right.subarray(i, end))
      : encoder.encodeBuffer(leftChunk);
    if (mp3buf.length > 0) {
      chunks.push(mp3buf);
      totalMp3Bytes += mp3buf.length;
    }
  }

  const tail = encoder.flush();
  if (tail.length > 0) {
    chunks.push(tail);
    totalMp3Bytes += tail.length;
  }

  const mp3Bytes = new Uint8Array(totalMp3Bytes);
  let offset = 0;
  for (const chunk of chunks) {
    mp3Bytes.set(chunk, offset);
    offset += chunk.length;
  }

  return {
    mp3Bytes,
    sampleRate,
    channels: safeChannels,
    bitrateKbps,
    durationSeconds,
    peaks,
  };
}
