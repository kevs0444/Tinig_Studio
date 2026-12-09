import test from "node:test";
import assert from "node:assert/strict";
import {
  hasTagalogContext,
  hasTaglishMix,
  normalizeTaglishForTts,
} from "./taglishNormalizer";

test("hasTagalogContext and hasTaglishMix detect Filipino and code-switched Taglish", () => {
  assert.equal(hasTagalogContext("Alam mo ba kung paano ito gumagana?"), true);
  assert.equal(hasTaglishMix("Alam mo ba kung paano gumagana ang battery ng electric video?"), true);
  assert.equal(hasTaglishMix("Purely English sentence without Filipino linkers."), false);
});

test("normalizeTaglishForTts smooths Taglish affixes, currency, percent, and PH acronyms", () => {
  const input = "I-check natin yung ₱1,500 budget & 85% battery sa NCR, tapos mag-save ng backup sa BGC!";
  const normalized = normalizeTaglishForTts(input);

  assert.ok(normalized.includes("ih-check"));
  assert.ok(normalized.includes("1500 pesos"));
  assert.ok(normalized.includes("budget at 85 percent"));
  assert.ok(normalized.includes("N-C-R"));
  assert.ok(normalized.includes("mag save"));
  assert.ok(normalized.includes("B-G-C"));
});

test("normalizeTaglishForTts handles English context without forcing Tagalog 'at'", () => {
  const normalized = normalizeTaglishForTts("Design & engineering for 100% reliability.");
  assert.equal(normalized, "Design and engineering for 100 percent reliability.");
});
