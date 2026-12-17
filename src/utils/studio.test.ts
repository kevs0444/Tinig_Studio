import test from "node:test";
import assert from "node:assert/strict";
import { SAMPLE_SCRIPT } from "../data/scriptData";
import {
  buildDownloadFilename,
  buildTargetDurationInstruction,
  computeBeatTimings,
  computeMeasuredElevenLabsSpeed,
  computeScriptStats,
  deriveTitleFromScript,
  evaluateDurationFit,
  findActiveBeatIndex,
  formatSrtTimestamp,
  formatTimecode,
  generateSrt,
  hasExplicitScriptTitle,
  joinBeatsToScript,
  splitScriptIntoBeats,
} from "./scriptUtils";
import {
  encodeFloat32PcmToWav,
  extractWavPeaks,
  formatFileSize,
  parseWavHeader,
} from "./wavUtils";
import { encodeWavToMp3 } from "./mp3Encoder";
import { applyBroadcastWarmth } from "./vocalProcessor";

function createSyntheticWav(sampleRate = 24000, durationSeconds = 1): Uint8Array {
  const numSamples = Math.floor(sampleRate * durationSeconds);
  const dataSize = numSamples * 2;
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
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // ByteRate
  view.setUint16(32, 2, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeAscii(36, "data");
  view.setUint32(40, dataSize, true);

  // Fill first half quiet, second half louder sine wave
  for (let i = 0; i < numSamples; i++) {
    const amp = i < numSamples / 2 ? 4000 : 24000;
    const sample = Math.round(Math.sin((2 * Math.PI * 440 * i) / sampleRate) * amp);
    view.setInt16(44 + i * 2, sample, true);
  }

  return bytes;
}

test("SAMPLE_SCRIPT splits cleanly into 12 Filipino beats and round-trips", () => {
  const beats = splitScriptIntoBeats(SAMPLE_SCRIPT);
  assert.equal(beats.length, 12);
  assert.ok(beats[0].text.startsWith("Alam mo ba na bago pa tayo"));
  assert.equal(beats[10].text, "Ako si Juan, at ito ang System Shapers!");
  assert.equal(beats[11].text, "EXPLORE. LEARN. INNOVATE.");

  const joined = joinBeatsToScript(beats);
  assert.equal(splitScriptIntoBeats(joined).length, 12);
});

test("computeScriptStats calculates word counts and pace-sensitive estimates", () => {
  const natural = computeScriptStats(SAMPLE_SCRIPT, "natural");
  const measured = computeScriptStats(SAMPLE_SCRIPT, "measured");
  const brisk = computeScriptStats(SAMPLE_SCRIPT, "brisk");

  assert.equal(natural.beatCount, 12);
  assert.ok(natural.wordCount >= 200 && natural.wordCount <= 220);
  assert.ok(measured.estimatedSeconds > natural.estimatedSeconds);
  assert.ok(natural.estimatedSeconds > brisk.estimatedSeconds);
});

test("computeBeatTimings distributes exact total duration across all beats", () => {
  const beats = splitScriptIntoBeats(SAMPLE_SCRIPT);
  const timed = computeBeatTimings(beats, 72.5);

  assert.equal(timed.length, 12);
  assert.equal(timed[0].startSeconds, 0);
  assert.equal(timed[timed.length - 1].endSeconds, 72.5);

  for (let i = 1; i < timed.length; i++) {
    assert.equal(timed[i].startSeconds, timed[i - 1].endSeconds);
    assert.ok(timed[i].durationSeconds > 0);
  }

  assert.equal(findActiveBeatIndex(timed, 0), 0);
  assert.equal(findActiveBeatIndex(timed, 72.4), 11);
});

test("formatSrtTimestamp and generateSrt output valid SRT syntax", () => {
  assert.equal(formatSrtTimestamp(0), "00:00:00,000");
  assert.equal(formatSrtTimestamp(65.432), "00:01:05,432");
  assert.equal(formatTimecode(78), "01:18");

  const beats = splitScriptIntoBeats("Una.\n\nPangalawa.");
  const timed = computeBeatTimings(beats, 6);
  const srt = generateSrt(timed);
  assert.ok(srt.includes("1\n00:00:00,000 --> "));
  assert.ok(srt.includes("Una."));
  assert.ok(srt.includes("Pangalawa."));
  assert.ok(srt.includes("--> 00:00:06,000"));
});

test("parseWavHeader and extractWavPeaks parse 24kHz PCM WAV buffers accurately", () => {
  const wav = createSyntheticWav(24000, 1.5);
  const header = parseWavHeader(wav);

  assert.equal(header.sampleRate, 24000);
  assert.equal(header.channels, 1);
  assert.equal(header.bitsPerSample, 16);
  assert.equal(header.durationSeconds, 1.5);

  const peaks = extractWavPeaks(wav, 32);
  assert.equal(peaks.length, 32);
  assert.ok(peaks[24] > peaks[4], "Second half of synthetic WAV should have higher peaks");
  assert.ok(peaks.every((p) => p >= 0.08 && p <= 1));
});

test("encodeWavToMp3 produces valid MP3 frames smaller than source WAV", () => {
  const wav = createSyntheticWav(24000, 1.0);
  const result = encodeWavToMp3(wav, 128);

  assert.equal(result.sampleRate, 24000);
  assert.equal(result.channels, 1);
  assert.equal(result.bitrateKbps, 128);
  assert.equal(result.durationSeconds, 1.0);
  assert.equal(result.peaks.length, 92);
  assert.ok(result.mp3Bytes.byteLength > 500, "MP3 output should contain encoded frames");
  assert.ok(
    result.mp3Bytes.byteLength < wav.byteLength,
    "128 kbps MP3 should be smaller than uncompressed PCM WAV"
  );
  // MPEG audio frame sync: first 11 bits are all 1s (0xFF followed by >= 0xE0)
  assert.equal(result.mp3Bytes[0], 0xff);
  assert.equal(result.mp3Bytes[1] & 0xe0, 0xe0);
});

test("buildDownloadFilename and formatFileSize format cleanly for MP3 and WAV", () => {
  assert.equal(
    buildDownloadFilename("Kapeng Barako Intro", "fil-PH-Standard-C", "mp3"),
    "kapeng-barako-intro-fil-ph-standard-c.mp3"
  );
  assert.equal(
    buildDownloadFilename("", "fil-PH-Standard-C", "mp3"),
    "narration-fil-ph-standard-c.mp3"
  );
  assert.equal(
    buildDownloadFilename("Taguig & BGC: System Shapers", "fil-PH-Standard-C", "wav"),
    "taguig-bgc-system-shapers-fil-ph-standard-c.wav"
  );
  assert.equal(formatFileSize(1536), "1.5 KB");
});

test("encodeFloat32PcmToWav writes a valid 16-bit PCM WAV buffer", () => {
  const sampleRate = 24000;
  const numFrames = 12000; // 0.5s
  const mono = new Float32Array(numFrames);
  for (let i = 0; i < numFrames; i++) {
    mono[i] = Math.sin((2 * Math.PI * 440 * i) / sampleRate) * 0.5;
  }

  const wav = encodeFloat32PcmToWav([mono], sampleRate);
  const header = parseWavHeader(wav);
  assert.equal(header.sampleRate, 24000);
  assert.equal(header.channels, 1);
  assert.equal(header.bitsPerSample, 16);
  assert.equal(header.durationSeconds, 0.5);
});

test("deriveTitleFromScript extracts clean smart titles for headings, ALL CAPS, and arbitrary scripts", () => {
  assert.equal(deriveTitleFromScript("# Ang Alamat ng Bulkang Mayon\n\nNoong unang panahon..."), "Ang Alamat ng Bulkang Mayon");
  assert.equal(deriveTitleFromScript("# BAKIT BAWAL MAGWALIS SA GABI?\n\nAlam mo ba?"), "Bakit Bawal Magwalis sa Gabi?");
  assert.equal(deriveTitleFromScript("Title: MAY UTANG KA BANG 170K?\n\nNarito..."), "May Utang Ka Bang 170K?");
  assert.equal(deriveTitleFromScript("**TAGUIG AT BGC SA PH**\n\nKwento..."), "Taguig at BGC sa PH");
  assert.equal(hasExplicitScriptTitle("# BAKIT BAWAL MAGWALIS SA GABI?\n\nAlam mo ba?"), true);
  assert.equal(hasExplicitScriptTitle("Alam mo ba? May mga Pilipinong..."), false);
  assert.equal(deriveTitleFromScript("\n\n  Maikling kwento tungkol sa kape."), "Maikling kwento tungkol sa kape.");
  assert.equal(deriveTitleFromScript("   "), "");
  const longLine = "Isa itong napakahabang pamagat na dapat putulin sa tamang pagitan ng mga salita";
  const derived = deriveTitleFromScript(longLine);
  assert.ok(derived.length <= 56 && derived.length > 0);
});

test("evaluateDurationFit, buildTargetDurationInstruction, and computeMeasuredElevenLabsSpeed calibrate 30s/1m/1m30/2m targets", () => {
  const onTarget = evaluateDurationFit(150, 61, 60, "natural");
  assert.equal(onTarget.fit, "on_target");
  assert.match(onTarget.guidance, /On target for 01:00/);

  const tooShort = evaluateDurationFit(60, 26, 90, "natural");
  assert.equal(tooShort.fit, "too_short");
  assert.match(tooShort.guidance, /add ~/i);

  const tooLong = evaluateDurationFit(210, 88, 30, "natural");
  assert.equal(tooLong.fit, "too_long");
  assert.match(tooLong.guidance, /trim ~/i);

  const instr = buildTargetDurationInstruction(120, 300);
  assert.match(instr, /120 seconds/);
  assert.match(instr, /02:00/);

  // Speed clamping guardrails (0.78 - 1.20)
  assert.equal(computeMeasuredElevenLabsSpeed(1.0, 66, 60), 1.1);
  assert.equal(computeMeasuredElevenLabsSpeed(1.0, 200, 30), 1.2);
  assert.equal(computeMeasuredElevenLabsSpeed(1.0, 20, 120), 0.78);
});

test("applyBroadcastWarmth preserves length, avoids overflow, and warms bright signals", () => {
  const sr = 24000;
  const n = 24000;
  const pcm = new Int16Array(n);
  // Mix 200 Hz warm fundamental + 5500 Hz bright hiss
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const val = 0.35 * Math.sin(2 * Math.PI * 200 * t) + 0.35 * Math.sin(2 * Math.PI * 5500 * t);
    pcm[i] = Math.round(val * 32767);
  }
  const warm = applyBroadcastWarmth(pcm, sr);
  assert.equal(warm.length, n);
  let maxAbs = 0;
  for (let i = 0; i < n; i++) {
    const a = Math.abs(warm[i]);
    if (a > maxAbs) maxAbs = a;
  }
  assert.ok(maxAbs > 10000 && maxAbs <= 32767);

  const wav = createSyntheticWav(sr, 1.0);
  const mp3Result = encodeWavToMp3(wav, 128, { broadcastWarmth: true });
  assert.ok(mp3Result.mp3Bytes.byteLength > 500);
  assert.equal(mp3Result.mp3Bytes[0], 0xff);
  assert.equal(mp3Result.mp3Bytes[1] & 0xe0, 0xe0);
});
