import test from "node:test";
import assert from "node:assert/strict";
import { SAMPLE_SCRIPT } from "../data/scriptData";
import {
  chunkScriptForSynthesis,
  concatenateFloat32Chunks,
  getPauseMsForBreak,
  resampleMonoLinear,
  splitChunkInHalf,
  trimPcmSilence,
} from "./ttsChunker";

test("chunkScriptForSynthesis keeps short scripts as a single chunk", () => {
  const shortText = "Alam mo ba? Maikling script lang ito para sa test.";
  const chunks = chunkScriptForSynthesis(shortText, 420);
  assert.equal(chunks.length, 1);
  assert.equal(chunks[0].text, shortText);
  assert.equal(chunks[0].breakAfter, "none");
});

test("chunkScriptForSynthesis splits SAMPLE_SCRIPT into bounded chunks preserving all text", () => {
  const chunks = chunkScriptForSynthesis(SAMPLE_SCRIPT, 420);
  assert.ok(chunks.length >= 3, `Expected >= 3 chunks, got ${chunks.length}`);
  for (const chunk of chunks) {
    assert.ok(
      chunk.text.length <= 420,
      `Chunk exceeded maxChars (420): ${chunk.text.length}`
    );
  }
  assert.equal(chunks[chunks.length - 1].breakAfter, "none");

  const norm = (s: string) => s.replace(/\s+/g, " ").trim();
  assert.equal(norm(chunks.map((c) => c.text).join(" ")), norm(SAMPLE_SCRIPT));

  // Default chunk size (650) keeps a typical 60s script to fewer chunks (fewer RPM bursts)
  const defaultChunks = chunkScriptForSynthesis(SAMPLE_SCRIPT);
  assert.ok(defaultChunks.length >= 2 && defaultChunks.length <= 4);
  assert.ok(defaultChunks.every((c) => c.text.length <= 650));
});

test("chunkScriptForSynthesis splits a single long paragraph without spaces around periods cleanly", () => {
  const onePara = Array.from({ length: 12 }, (_, i) =>
    `Ito ang pangungusap bilang ${i + 1} na may sapat na haba para mag-split.`
  ).join(" ");
  const chunks = chunkScriptForSynthesis(onePara, 220);
  assert.ok(chunks.length >= 3);
  assert.ok(chunks.every((c) => c.text.length <= 220));
  assert.equal(chunks.map((c) => c.text).join(" "), onePara);
});

test("splitChunkInHalf splits cleanly at sentence or word boundaries for timeout self-healing", () => {
  const twoSentences =
    "Unang pangungusap ito tungkol sa kasaysayan ng Pilipinas. Pangalawang pangungusap naman ito tungkol sa kultura at agham.";
  const split = splitChunkInHalf(twoSentences);
  assert.ok(split);
  assert.equal(split[0], "Unang pangungusap ito tungkol sa kasaysayan ng Pilipinas.");
  assert.equal(split[1], "Pangalawang pangungusap naman ito tungkol sa kultura at agham.");

  assert.equal(splitChunkInHalf("Too short."), null);
});

test("trimPcmSilence strips leading and trailing dead air while keeping short padding", () => {
  const sr = 1000; // 1 sample = 1 ms for simple assertions
  const pcm = new Float32Array(200);
  for (let i = 60; i < 140; i += 1) {
    pcm[i] = 0.5;
  }
  const trimmed = trimPcmSilence(pcm, sr, 0.01, 10);
  // Active region is [60..139] (80 samples) + 10ms pad on each side = 100 samples
  assert.equal(trimmed.length, 100);
  assert.equal(trimmed[0], 0);
  assert.equal(trimmed[10], 0.5);
  assert.equal(trimmed[89], 0.5);
});

test("resampleMonoLinear and concatenateFloat32Chunks align rates and insert exact pauses", () => {
  const a = new Float32Array(1000).fill(0.4);
  const b = new Float32Array(500).fill(0.4);
  const resampled = resampleMonoLinear(b, 24000, 48000);
  assert.equal(resampled.length, 1000);

  const combined = concatenateFloat32Chunks(
    [
      { pcm: a, pauseAfterMs: getPauseMsForBreak("paragraph") },
      { pcm: resampled, pauseAfterMs: getPauseMsForBreak("none") },
    ],
    1000
  );
  // 1000 + 220ms pause + 1000 = 2220 samples
  assert.equal(combined.length, 2220);
  assert.equal(combined[1100], 0);
  assert.equal(combined[0], 0); // 4ms edge fade starts at 0
  assert.ok(combined[500] > 0.39);
});
