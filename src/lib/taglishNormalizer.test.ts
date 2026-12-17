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

test("normalizeTaglishForTts fixes Simbang Gabi Tagalog glides, Markdown headings, and Misa de Gallo", () => {
  const script = [
    "# BAKIT SIYAM NA GABI ANG SIMBANG GABI?",
    "",
    "Alam mo ba? Tuwing sasapit ang Disyembre, maraming Pilipino ang gumigising nang alas-kuwatro ng madaling-araw para magsimba!",
    "",
    "Pero bakit nga ba siyam na araw ang Simbang Gabi?",
    "",
    "Tinatawag din itong Misa de Gallo, o misa ng tandang!",
  ].join("\n");

  const normalized = normalizeTaglishForTts(script);

  assert.ok(!normalized.includes("# "), "Should strip Markdown heading marker");
  assert.ok(normalized.toLowerCase().includes("syam na araw"));
  assert.ok(!/\bsiyam\b/i.test(normalized));
  assert.ok(normalized.includes("alas kwatro ng madaling araw"));
  assert.ok(normalized.includes("Misa de Galyo"));
});

test("normalizeTaglishForTts applies Philippine Spanish loanword phonetics in Tagalog context", () => {
  const input = "Noong Noche Buena sa Quiapo at Malacañang, nagdasal sila sa Santo Niño at bumiyahe sa Cordillera.";
  const normalized = normalizeTaglishForTts(input);

  assert.ok(normalized.includes("Notse Bwena"));
  assert.ok(normalized.includes("Kyapo"));
  assert.ok(normalized.includes("Malakanyang"));
  assert.ok(normalized.includes("Santo Ninyo"));
  assert.ok(normalized.includes("Kordilyera"));
});

test("normalizeTaglishForTts handles English context without forcing Tagalog 'at' or Spanish rewrites", () => {
  const normalized = normalizeTaglishForTts("Design & engineering for 100% reliability in a fiesta pueblo.");
  assert.equal(normalized, "Design and engineering for 100 percent reliability in a fiesta pueblo.");
});
