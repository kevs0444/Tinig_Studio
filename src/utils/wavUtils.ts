export function base64ToUint8Array(base64: string): Uint8Array {
  if (typeof Buffer !== "undefined") {
    const buf = Buffer.from(base64, "base64");
    return new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength);
  }
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

export function parseWavHeader(bytes: Uint8Array): {
  sampleRate: number;
  channels: number;
  bitsPerSample: number;
  dataOffset: number;
  dataLength: number;
  durationSeconds: number;
} {
  if (bytes.length < 44) {
    return {
      sampleRate: 24000,
      channels: 1,
      bitsPerSample: 16,
      dataOffset: 0,
      dataLength: bytes.length,
      durationSeconds: bytes.length / 48000,
    };
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const riff =
    String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === "RIFF";
  const wave =
    String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) === "WAVE";

  if (!riff || !wave) {
    return {
      sampleRate: 24000,
      channels: 1,
      bitsPerSample: 16,
      dataOffset: 0,
      dataLength: bytes.length,
      durationSeconds: bytes.length / 48000,
    };
  }

  const channels = view.getUint16(22, true) || 1;
  const sampleRate = view.getUint32(24, true) || 24000;
  const byteRate = view.getUint32(28, true) || sampleRate * channels * 2;
  const bitsPerSample = view.getUint16(34, true) || 16;

  let offset = 12;
  let dataOffset = 44;
  let dataLength = Math.max(0, bytes.length - 44);

  while (offset + 8 <= bytes.length) {
    const chunkId = String.fromCharCode(
      bytes[offset],
      bytes[offset + 1],
      bytes[offset + 2],
      bytes[offset + 3]
    );
    const chunkSize = view.getUint32(offset + 4, true);
    if (chunkId === "data") {
      dataOffset = offset + 8;
      dataLength = Math.min(chunkSize, bytes.length - dataOffset);
      break;
    }
    offset += 8 + chunkSize;
  }

  const durationSeconds = byteRate > 0 ? dataLength / byteRate : 0;
  return {
    sampleRate,
    channels,
    bitsPerSample,
    dataOffset,
    dataLength,
    durationSeconds,
  };
}

export function extractWavPeaks(bytes: Uint8Array, barCount = 96): number[] {
  const safeBarCount = Math.max(8, Math.min(256, Math.floor(barCount)));
  const { dataOffset, dataLength, bitsPerSample } = parseWavHeader(bytes);
  const bytesPerSample = Math.max(1, bitsPerSample / 8);
  const totalSamples = Math.floor(dataLength / bytesPerSample);

  if (totalSamples <= 0) {
    return Array.from({ length: safeBarCount }, () => 0.12);
  }

  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const samplesPerBar = Math.max(1, Math.floor(totalSamples / safeBarCount));
  const rawPeaks: number[] = [];

  for (let bar = 0; bar < safeBarCount; bar++) {
    const startSample = bar * samplesPerBar;
    const endSample = Math.min(totalSamples, startSample + samplesPerBar);
    const stride = Math.max(1, Math.floor((endSample - startSample) / 64));
    let maxAmp = 0;

    for (let s = startSample; s < endSample; s += stride) {
      const bytePos = dataOffset + s * bytesPerSample;
      if (bytePos + bytesPerSample > bytes.length) break;
      let sampleNorm = 0;
      if (bitsPerSample === 16) {
        sampleNorm = Math.abs(view.getInt16(bytePos, true)) / 32768;
      } else {
        sampleNorm = Math.abs(bytes[bytePos] - 128) / 128;
      }
      if (sampleNorm > maxAmp) {
        maxAmp = sampleNorm;
      }
    }
    rawPeaks.push(maxAmp);
  }

  const peakMax = Math.max(0.05, ...rawPeaks);
  return rawPeaks.map((v) => {
    const normalized = Math.min(1, v / peakMax);
    return Math.round(Math.max(0.08, normalized) * 1000) / 1000;
  });
}

export function createAudioBlobUrl(base64Audio: string, mimeType = "audio/mpeg"): string {
  const bytes = base64ToUint8Array(base64Audio);
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  const blob = new Blob([copy], { type: mimeType });
  return URL.createObjectURL(blob);
}

export function encodeFloat32PcmToWav(
  channels: Float32Array[],
  sampleRate: number
): Uint8Array {
  const channelCount = Math.max(1, channels.length);
  const numFrames = channels[0]?.length ?? 0;
  const bitsPerSample = 16;
  const blockAlign = channelCount * (bitsPerSample / 8);
  const byteRate = sampleRate * blockAlign;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      bytes[offset + i] = str.charCodeAt(i);
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true); // PCM subchunk size
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, channelCount, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, byteRate, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitsPerSample, true);
  writeAscii(36, "data");
  view.setUint32(40, dataSize, true);

  let writeOffset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < channelCount; ch++) {
      const sample = channels[ch]?.[i] ?? 0;
      const clamped = Math.max(-1, Math.min(1, sample));
      const int16 = clamped < 0 ? Math.round(clamped * 32768) : Math.round(clamped * 32767);
      view.setInt16(writeOffset, int16, true);
      writeOffset += 2;
    }
  }

  return bytes;
}

export async function convertAudioBlobUrlToWav(
  mp3Url: string
): Promise<{ wavUrl: string; byteLength: number }> {
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    throw new Error("WAV conversion requires Web Audio API support in this browser.");
  }

  const response = await fetch(mp3Url);
  const arrayBuffer = await response.arrayBuffer();
  const audioCtx = new AudioCtx();
  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
    const channels: Float32Array[] = [];
    for (let ch = 0; ch < decoded.numberOfChannels; ch++) {
      channels.push(decoded.getChannelData(ch));
    }
    const wavBytes = encodeFloat32PcmToWav(channels, decoded.sampleRate);
    const copy = new Uint8Array(wavBytes.byteLength);
    copy.set(wavBytes);
    const wavBlob = new Blob([copy], { type: "audio/wav" });
    return {
      wavUrl: URL.createObjectURL(wavBlob),
      byteLength: wavBytes.byteLength,
    };
  } finally {
    await audioCtx.close().catch(() => {});
  }
}

export async function extractAudioUrlPeaks(
  audioUrl: string,
  barCount = 92
): Promise<{ peaks: number[]; durationSeconds: number }> {
  const safeBarCount = Math.max(8, Math.min(256, Math.floor(barCount)));
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) {
    return {
      peaks: Array.from({ length: safeBarCount }, () => 0.25),
      durationSeconds: 0,
    };
  }

  const response = await fetch(audioUrl);
  const arrayBuffer = await response.arrayBuffer();
  const audioCtx = new AudioCtx();
  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuffer.slice(0));
    const channelData = decoded.getChannelData(0);
    const totalSamples = channelData.length;
    if (totalSamples <= 0) {
      return {
        peaks: Array.from({ length: safeBarCount }, () => 0.15),
        durationSeconds: decoded.duration || 0,
      };
    }

    const samplesPerBar = Math.max(1, Math.floor(totalSamples / safeBarCount));
    const rawPeaks: number[] = [];
    for (let bar = 0; bar < safeBarCount; bar++) {
      const start = bar * samplesPerBar;
      const end = Math.min(totalSamples, start + samplesPerBar);
      const stride = Math.max(1, Math.floor((end - start) / 64));
      let maxAmp = 0;
      for (let i = start; i < end; i += stride) {
        const amp = Math.abs(channelData[i]);
        if (amp > maxAmp) maxAmp = amp;
      }
      rawPeaks.push(maxAmp);
    }

    const peakMax = Math.max(0.05, ...rawPeaks);
    return {
      peaks: rawPeaks.map((v) => {
        const normalized = Math.min(1, v / peakMax);
        return Math.round(Math.max(0.08, normalized) * 1000) / 1000;
      }),
      durationSeconds: decoded.duration || 0,
    };
  } finally {
    await audioCtx.close().catch(() => {});
  }
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
