import test from "node:test";
import assert from "node:assert/strict";
import {
  estimateElevenLabsDurationFromAlignment,
  mapPaceToElevenLabsSpeed,
  sortElevenLabsVoices,
} from "./elevenLabs";
import type { ElevenLabsVoiceItem } from "@/types";

test("mapPaceToElevenLabsSpeed maps studio pace options within ElevenLabs range", () => {
  assert.equal(mapPaceToElevenLabsSpeed("measured"), 0.9);
  assert.equal(mapPaceToElevenLabsSpeed("natural"), 1.0);
  assert.equal(mapPaceToElevenLabsSpeed("brisk"), 1.12);
  assert.equal(mapPaceToElevenLabsSpeed("unknown"), 1.0);
});

test("estimateElevenLabsDurationFromAlignment uses alignment end times and falls back cleanly", () => {
  assert.equal(
    estimateElevenLabsDurationFromAlignment(
      { character_end_times_seconds: [0.12, 0.45, 2.345] },
      "Kumusta",
      "natural"
    ),
    2.35
  );

  const fallback = estimateElevenLabsDurationFromAlignment(
    undefined,
    "Kumusta kaibigan at maligayang pagdating sa System Shapers!",
    "natural"
  );
  assert.ok(fallback >= 1);
});

test("sortElevenLabsVoices prioritizes Juan - System Shapers, Pinoy Broadcaster, and custom voices", () => {
  const input: ElevenLabsVoiceItem[] = [
    { id: "p1", name: "Adam", category: "premade", isCustom: false },
    { id: "c1", name: "Kalbong Pinoy - Calm", category: "professional", isCustom: true },
    { id: "pb", name: "Pinoy Broadcaster - Tagalog Accent", category: "professional", isCustom: true },
    { id: "js", name: "Juan - System Shapers", category: "generated", isCustom: true },
    { id: "p2", name: "Rachel", category: "premade", isCustom: false },
  ];

  const sorted = sortElevenLabsVoices(input);
  assert.deepEqual(
    sorted.map((v) => v.id),
    ["js", "pb", "c1", "p1", "p2"]
  );
});
