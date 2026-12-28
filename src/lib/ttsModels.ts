export interface GeminiTtsModelConfig {
  id: string;
  useSpeechMetadata: boolean;
}

export const GEMINI_TTS_MODELS: readonly GeminiTtsModelConfig[] = [
  { id: "gemini-3.8-flash-tts", useSpeechMetadata: true },
  { id: "gemini-3.8-flash-lite-tts", useSpeechMetadata: true },
  { id: "gemini-3.1-flash-tts-preview", useSpeechMetadata: false },
  { id: "gemini-2.5-flash-preview-tts", useSpeechMetadata: false },
] as const;

export type TtsFailureCode = "rate_limit" | "timeout" | "unavailable";

const MODEL_ID_SET = new Set(GEMINI_TTS_MODELS.map((m) => m.id));

/**
 * Selects the ordered Gemini TTS model candidates for a request.
 * - When `strictModel` is true and `preferredModel` is valid, returns ONLY that model
 *   so multi-chunk takes never mix two different voices/tones inside one audio file.
 * - Otherwise skips any `excludeModels` and starts from `preferredModel` (if valid).
 */
export function resolveGeminiModelCandidates(options?: {
  preferredModel?: string | null;
  excludeModels?: readonly string[];
  strictModel?: boolean;
}): GeminiTtsModelConfig[] {
  const preferred =
    typeof options?.preferredModel === "string" && MODEL_ID_SET.has(options.preferredModel)
      ? options.preferredModel
      : null;

  if (options?.strictModel && preferred) {
    const exact = GEMINI_TTS_MODELS.find((m) => m.id === preferred);
    return exact ? [exact] : [];
  }

  const excluded = new Set(
    Array.isArray(options?.excludeModels)
      ? options.excludeModels.filter((m): m is string => typeof m === "string")
      : []
  );

  const filtered = GEMINI_TTS_MODELS.filter((m) => !excluded.has(m.id));
  if (!preferred) return filtered;

  const preferredCfg = filtered.find((m) => m.id === preferred);
  if (!preferredCfg) return filtered;

  return [preferredCfg, ...filtered.filter((m) => m.id !== preferred)];
}
