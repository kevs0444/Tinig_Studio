import test from "node:test";
import assert from "node:assert/strict";
import { GEMINI_TTS_MODELS, resolveGeminiModelCandidates } from "./ttsModels";

test("resolveGeminiModelCandidates returns full fallback chain by default", () => {
  const result = resolveGeminiModelCandidates();
  assert.deepEqual(
    result.map((m) => m.id),
    GEMINI_TTS_MODELS.map((m) => m.id)
  );
});

test("resolveGeminiModelCandidates skips excluded models without mutating order", () => {
  const result = resolveGeminiModelCandidates({
    excludeModels: ["gemini-3.8-flash-tts"],
  });
  assert.deepEqual(
    result.map((m) => m.id),
    [
      "gemini-3.8-flash-lite-tts",
      "gemini-3.1-flash-tts-preview",
      "gemini-2.5-flash-preview-tts",
    ]
  );
});

test("resolveGeminiModelCandidates locks strictly to one model when strictModel=true", () => {
  const result = resolveGeminiModelCandidates({
    preferredModel: "gemini-3.8-flash-lite-tts",
    strictModel: true,
    excludeModels: ["gemini-3.8-flash-lite-tts"],
  });
  assert.deepEqual(
    result.map((m) => m.id),
    ["gemini-3.8-flash-lite-tts"]
  );
});

test("resolveGeminiModelCandidates promotes valid preferredModel first when non-strict", () => {
  const result = resolveGeminiModelCandidates({
    preferredModel: "gemini-3.1-flash-tts-preview",
    excludeModels: ["gemini-3.8-flash-tts"],
  });
  assert.deepEqual(
    result.map((m) => m.id),
    [
      "gemini-3.1-flash-tts-preview",
      "gemini-3.8-flash-lite-tts",
      "gemini-2.5-flash-preview-tts",
    ]
  );
});

test("resolveGeminiModelCandidates returns empty list when all models are excluded", () => {
  const result = resolveGeminiModelCandidates({
    excludeModels: GEMINI_TTS_MODELS.map((m) => m.id),
  });
  assert.equal(result.length, 0);
});
