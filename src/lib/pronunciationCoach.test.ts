import test from "node:test";
import assert from "node:assert/strict";
import {
  buildSafeCoachReplacements,
  sanitizeCoachSuggestions,
} from "./pronunciationCoach";

test("sanitizeCoachSuggestions keeps verbatim script terms and drops hallucinated or unsafe items", () => {
  const script = "Ang Santelmo ay makikita sa latian at kaugnay ng St. Elmo's Fire sa gabi.";
  const cleaned = sanitizeCoachSuggestions(
    [
      {
        written: "Santelmo",
        spoken: "San-tel-mo",
        reason: "Stress on second syllable",
        category: "folklore_local",
      },
      {
        written: "gabi",
        spoken: "gabi",
        reason: "Stress on last syllable ga-BI (night)",
        category: "tagalog_stress",
      },
      {
        written: "NotInScript",
        spoken: "No-tin-skript",
        reason: "Hallucinated word",
        category: "custom",
      },
      {
        written: "latian",
        spoken: "/la.ti.an/",
        reason: "Contains disallowed IPA slashes",
        category: "folklore_local",
      },
    ],
    script
  );

  assert.equal(cleaned.length, 2);
  assert.equal(cleaned[0].written, "Santelmo");
  assert.equal(cleaned[1].written, "gabi");

  const rewrites = buildSafeCoachReplacements(cleaned);
  assert.equal(rewrites.length, 1);
  assert.equal(rewrites[0].spoken, "San-tel-mo");
});
