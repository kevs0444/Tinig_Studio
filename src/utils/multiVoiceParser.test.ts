import test from "node:test";
import assert from "node:assert/strict";
import {
  buildMultiVoiceSynthesisQueue,
  detectCastSummary,
  hasDialogueForMultiVoice,
  parseMultiVoiceScript,
} from "./multiVoiceParser";

const ATE_STORY_SCRIPT = `May isang lumang litrato ang isang lalaki na hindi niya kayang itapon.

Apat na larawan sa isang photobooth… kasama ang ate niyang halos naging pangalawang nanay niya.

Noong bata pa siya, si Ate ang naghahanda ng pagkain niya, nag-aayos ng gamit niya, at naghahatid sa kanya sa school.

Pero nang lumaki siya, naging abala na siya sa trabaho at sariling buhay.

Madalas hindi niya sinasagot ang tawag ng ate niya.

Minsan pa nga, sinabi niya, "Ate, huwag ka nang tumawag nang tumawag. Busy ako."

Tahimik lang itong sumagot, "Sige, ingat ka palagi."

Isang araw, umuwi siya sa dati nilang bahay.

Wala na ang mga gamit ng ate niya.

Sa ibabaw ng mesa, nakita niya ang lumang photobooth strip at isang maliit na sulat.

Nakasulat doon:

"Alam kong malaki ka na. Hindi mo na ako kailangan gaya ng dati. Pero kahit kailan, hindi ako titigil na maging ate mo."

Napaupo siya at napaiyak.

Dahil ilang buwan na pala siyang wala…

At hindi na niya maririnig ulit ang boses na dati niyang iniiwasang sagutin.

Hinawakan niya ang huling larawan nilang dalawa.

At doon niya na-realize…

Minsan, habang abala tayong lumaki, nakakalimutan nating may mga taong naiwan sa likod para lang mapalaki tayo.

Kaya kung may ate o kuya ka pa…

Kumustahin mo naman sila.`;

test("hasDialogueForMultiVoice detects quoted Tagalog stories and explicit speaker tags", () => {
  assert.equal(hasDialogueForMultiVoice(ATE_STORY_SCRIPT), true);
  assert.equal(hasDialogueForMultiVoice("Ate: Ingat ka palagi.\n\nJuan: Salamat po."), true);
  assert.equal(hasDialogueForMultiVoice("Simpleng kwento lang na walang dayalogo."), false);
});

test("parseMultiVoiceScript casts the Ate story accurately into Narrator, Male, and Female voices", () => {
  const segments = parseMultiVoiceScript(ATE_STORY_SCRIPT);
  const quotes = segments.filter((s) => s.isQuote);

  assert.equal(quotes.length, 3, `Expected 3 quoted lines, got ${quotes.length}`);
  assert.equal(quotes[0].role, "male");
  assert.equal(quotes[0].text, "Ate, huwag ka nang tumawag nang tumawag. Busy ako.");

  assert.equal(quotes[1].role, "female");
  assert.equal(quotes[1].text, "Sige, ingat ka palagi.");

  assert.equal(quotes[2].role, "female");
  assert.match(quotes[2].text, /hindi ako titigil na maging ate mo/i);
  assert.match(quotes[2].cue || "", /letter|softly/i);

  // All non-quote segments must remain narrator
  assert.ok(segments.filter((s) => !s.isQuote).every((s) => s.role === "narrator"));
});

test("parseMultiVoiceScript supports explicit tags and manual role overrides", () => {
  const tagged = `Narrator: Gabi na nang umuwi siya.

[Ate] Kumain ka na ba?

Lalaki: Busog pa ako, Ate.`;

  const segments = parseMultiVoiceScript(tagged);
  assert.equal(segments.length, 3);
  assert.deepEqual(
    segments.map((s) => s.role),
    ["narrator", "female", "male"]
  );

  const overridden = parseMultiVoiceScript(tagged, { 2: "female" });
  assert.equal(overridden[2].role, "female");
});

test("buildMultiVoiceSynthesisQueue merges consecutive narration while keeping dialogue isolated", () => {
  const segments = parseMultiVoiceScript(ATE_STORY_SCRIPT);
  const queue = buildMultiVoiceSynthesisQueue(segments, 650);

  // Much fewer requests than raw 20+ paragraphs, yet all 3 quotes stay isolated with exact roles
  assert.ok(queue.length >= 6 && queue.length <= 10, `Unexpected queue length: ${queue.length}`);
  const qQuotes = queue.filter((s) => s.isQuote);
  assert.equal(qQuotes.length, 3);
  assert.deepEqual(
    qQuotes.map((s) => s.role),
    ["male", "female", "female"]
  );
  assert.ok(queue.every((s) => s.text.length <= 650));
});

test("detectCastSummary identifies pure narrator explainers, multi-voice dramas, and female narrators", () => {
  const explainer = `Paano kung paggising mo bukas… hindi na sumikat ang araw?

Imagine mo, alas-dose na ng tanghali… pero parang hatinggabi pa rin!

Kaya ngayon, isipin mo… paano ka mabubuhay sa mundong walang umaga?`;

  const expSummary = detectCastSummary(explainer);
  assert.equal(expSummary.recommendedMode, "single");
  assert.equal(expSummary.summaryLabel, "Narrator only (Male)");
  assert.deepEqual(expSummary.rolesPresent, ["narrator"]);

  const ateSummary = detectCastSummary(ATE_STORY_SCRIPT);
  assert.equal(ateSummary.recommendedMode, "multi");
  assert.equal(ateSummary.summaryLabel, "Narrator + Male + Female");
  assert.deepEqual(ateSummary.counts, { narrator: ateSummary.counts.narrator, male: 1, female: 2 });

  const femaleNarrator = detectCastSummary(
    "Bilang isang ate, ako ang nag-aalaga sa bunso naming kapatid."
  );
  assert.equal(femaleNarrator.narratorGender, "female");
  assert.equal(femaleNarrator.recommendedNarratorVoiceId, "fil-PH-Female-Ate");
  assert.equal(femaleNarrator.summaryLabel, "Narrator only (Female)");
});
