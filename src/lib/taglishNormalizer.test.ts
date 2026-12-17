import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeScriptProfile,
  hasTagalogContext,
  hasTaglishMix,
  normalizeTaglishForTts,
  parseCustomPronunciationOverrides,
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

test("normalizeTaglishForTts dynamically expands titles, unseen ñ names, glides, reduplications, and scientific units", () => {
  const script =
    "Sa kuwentong-bayan ng Brgy. Baños at Mt. Makiling, nakita ni Dr. Castañeda ang St. Elmo's Fire at Santelmo sa latian. Huwag basta-bastang lumapit kahit 28°C at may CO2 o ATP!";
  const normalized = normalizeTaglishForTts(script);

  assert.ok(normalized.includes("kwentong bayan"));
  assert.ok(normalized.includes("Barangay Banyos"));
  assert.ok(normalized.includes("Mount Makiling"));
  assert.ok(normalized.includes("Doktor Kastanyeda") || normalized.includes("Doktor Castanyeda"));
  assert.ok(normalized.includes("Saint Elmo's Fire"));
  assert.ok(normalized.includes("San-tel-mo"));
  assert.ok(normalized.includes("la-ti-an"));
  assert.ok(normalized.includes("basta bastang"));
  assert.ok(normalized.includes("28 degrees Celsius"));
  assert.ok(normalized.includes("C-O-two"));
  assert.ok(normalized.includes("A-T-P"));
});

test("normalizeTaglishForTts preserves Tagalog glottal-stop hyphens while honoring custom cross-project rules", () => {
  const script = "May pag-asa at mag-aral tayo tungkol sa Biringan at T'boli.";
  const normalized = normalizeTaglishForTts(script, {
    customRules: [
      {
        id: "tboli",
        written: "T'boli",
        spoken: "Tih-bo-li",
        enabled: true,
      },
    ],
  });

  assert.ok(normalized.includes("pag-asa"));
  assert.ok(normalized.includes("mag-aral"));
  assert.ok(normalized.includes("Bi-ri-ngan"));
  assert.ok(normalized.includes("Tih-bo-li"));
});

test("normalizeTaglishForTts handles unseen Spanish ll/qu/ñ and Tagalog glides while guarding English words", () => {
  const script =
    "Sa biyahe ni Enrique Villanueva at Osmeña sa Biñan, may suwerte at kuwento raw kahit million pesos o yellow village ang question nila na quick at unique.";
  const normalized = normalizeTaglishForTts(script);

  assert.ok(normalized.includes("byahe"));
  assert.ok(normalized.includes("Enrike"));
  assert.ok(normalized.includes("Vilyanueva"));
  assert.ok(normalized.includes("Osmenya"));
  assert.ok(normalized.includes("Binyan"));
  assert.ok(normalized.includes("swerte"));
  assert.ok(normalized.includes("kwento"));
  // English guardlist MUST remain intact
  assert.ok(normalized.includes("million"));
  assert.ok(normalized.includes("yellow"));
  assert.ok(normalized.includes("village"));
  assert.ok(normalized.includes("question"));
  assert.ok(normalized.includes("quick"));
  assert.ok(normalized.includes("unique"));
});

test("parseCustomPronunciationOverrides parses word = spoken and word -> spoken lines", () => {
  const rules = parseCustomPronunciationOverrides("Bibingka = Bi-bing-ka\n- Ibalong -> I-ba-long\nignore plain note");
  assert.equal(rules.length, 2);
  assert.equal(rules[0].written, "Bibingka");
  assert.equal(rules[0].spoken, "Bi-bing-ka");
  assert.equal(rules[1].written, "Ibalong");
  assert.equal(rules[1].spoken, "I-ba-long");
});

test("analyzeScriptProfile detects trilingual cultural, folklore, and pure English scripts", () => {
  const simbang = analyzeScriptProfile(
    "Alam mo ba? Tuwing Disyembre, maraming Pilipino ang nagsisimba sa Misa de Gallo at Noche Buena sa Quiapo!"
  );
  assert.equal(simbang.detectedMode, "trilingual");
  assert.equal(simbang.detectedGenre, "cultural");
  assert.ok(simbang.spanishCount >= 2);

  const folklore = analyzeScriptProfile(
    "Sa alamat ng Biringan, may mahiwaga raw na tikbalang at duwende sa puno ng balete."
  );
  assert.equal(folklore.detectedGenre, "folklore");

  const english = analyzeScriptProfile("Modern battery engineering and electric vehicle design for the future.");
  assert.equal(english.detectedMode, "english");
});
