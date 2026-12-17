/**
 * Dynamic AI Pronunciation Coach for Tinig Studio.
 * Analyzes ANY future Tagalog / Taglish / English script before TTS synthesis
 * to detect stress-sensitive Tagalog homographs, folklore/regional proper nouns,
 * Philippine Spanish loanwords, and scientific/foreign terms.
 *
 * Non-destructive: suggestions apply ONLY to TTS payloads & Gemini style notes,
 * never altering editor scripts or .srt captions.
 */
import { GoogleGenAI, Type } from "@google/genai";
import type {
  PronunciationCoachResponse,
  PronunciationCoachSuggestion,
  PronunciationRuleCategory,
} from "../types";

const VALID_CATEGORIES = new Set<PronunciationRuleCategory>([
  "brand",
  "tagalog_stress",
  "tagalog_glide",
  "folklore_local",
  "spanish_ph",
  "science_english",
  "abbreviation",
  "custom",
]);

const COACH_MODELS = ["gemini-2.5-flash", "gemini-2.0-flash"] as const;
const MAX_CACHE_ENTRIES = 64;
const coachCache = new Map<string, PronunciationCoachResponse>();

const COACH_SYSTEM_PROMPT = `You are a Filipino (Metro Manila fil-PH) broadcast phonetic coach preparing scripts for AI Text-to-Speech (Gemini TTS & ElevenLabs).
Analyze the given script and identify ONLY words or short phrases (1-4 words max) that TTS engines commonly mispronounce in Filipino/Taglish storytelling:
1. Tagalog stress-sensitive homographs where context determines stress (e.g. "gabi" = night ga-BI vs taro GA-bi; "buhay", "bukas", "puno", "kita", "basa", "paso", "tala"). For these, keep "written" == "spoken" if spelling shouldn't change, OR give a gentle hyphenated syllable cue ONLY if safe, AND explain the exact syllable stress in "geminiStyleGuidance".
2. Uncommon Filipino folklore, historical, indigenous, or provincial names (e.g. Santelmo, latian, Biringan, T'boli, Ifugao, albularyo, balangay, Makahiya).
3. Philippine Spanish loanwords or abbreviations not yet normalized.
4. Scientific, botanical, medical, or foreign terms embedded inside Tagalog sentences (e.g. St. Elmo's Fire, bioluminescence, Nepenthes, corona discharge, photosynthesis).

STRICT SAFETY RULES:
- Return at most 8 high-impact items. If the script has no tricky words, return an empty suggestions array [].
- NEVER rewrite normal everyday Tagalog/English words (like "ang", "mga", "sa", "may", "at", "the", "and").
- "written" MUST appear verbatim in the script.
- "spoken" MUST be a short phonetic spelling (1-5 words max, no IPA slashes, plain readable letters/hyphens only) that sounds natural when spoken aloud by a Filipino TTS voice. If spelling should NOT be changed and only stress coaching is needed, set "spoken" equal to "written" and put the stress cue in "geminiStyleGuidance".
- "geminiStyleGuidance" MUST be <= 320 characters, compact, direct instructions for a native Filipino narrator.`;

function hashScript(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `${text.length}:${(h >>> 0).toString(16)}`;
}

/**
 * Deterministic safety guard so AI coach output can never corrupt scripts
 * or hallucinate long/unrelated substitutions.
 */
export function sanitizeCoachSuggestions(
  rawSuggestions: unknown,
  sourceText: string
): PronunciationCoachSuggestion[] {
  if (!Array.isArray(rawSuggestions)) return [];
  const lowerSource = sourceText.toLowerCase();
  const seen = new Set<string>();
  const cleaned: PronunciationCoachSuggestion[] = [];

  for (const item of rawSuggestions) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const written = typeof rec.written === "string" ? rec.written.trim() : "";
    const spoken = typeof rec.spoken === "string" ? rec.spoken.trim() : "";
    const reason = typeof rec.reason === "string" ? rec.reason.trim().slice(0, 140) : "";
    const rawCat = typeof rec.category === "string" ? rec.category.trim() : "custom";
    const category: PronunciationRuleCategory = VALID_CATEGORIES.has(
      rawCat as PronunciationRuleCategory
    )
      ? (rawCat as PronunciationRuleCategory)
      : "custom";

    if (!written || !spoken) continue;
    if (written.length < 2 || written.length > 48) continue;
    if (spoken.length < 2 || spoken.length > 64) continue;
    // Reject overly long phrase rewrites or IPA/weird punctuation
    if (written.split(/\s+/).length > 4 || spoken.split(/\s+/).length > 6) continue;
    if (/[\/\\\[\]{}<>]/.test(spoken)) continue;
    // Written term MUST genuinely exist in the input script
    if (!lowerSource.includes(written.toLowerCase())) continue;

    const key = written.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);

    cleaned.push({ written, spoken, reason, category });
    if (cleaned.length >= 8) break;
  }

  return cleaned;
}

export function buildSafeCoachReplacements(
  suggestions: PronunciationCoachSuggestion[]
): Array<{ written: string; spoken: string; note: string }> {
  return suggestions
    .filter((s) => s.written.toLowerCase() !== s.spoken.toLowerCase())
    .map((s) => ({
      written: s.written,
      spoken: s.spoken,
      note: s.reason,
    }));
}

export async function analyzeScriptPronunciation(params: {
  apiKey: string;
  scriptText: string;
  timeoutMs?: number;
}): Promise<PronunciationCoachResponse> {
  const trimmed = params.scriptText.trim();
  if (!trimmed || trimmed.length < 8) {
    return { suggestions: [], geminiStyleGuidance: "" };
  }

  const cacheKey = hashScript(trimmed);
  const cached = coachCache.get(cacheKey);
  if (cached) {
    return { ...cached, cached: true };
  }

  const ai = new GoogleGenAI({ apiKey: params.apiKey });
  const timeoutMs = params.timeoutMs ?? 8000;

  let lastError: unknown = null;
  for (const model of COACH_MODELS) {
    try {
      const responsePromise = ai.models.generateContent({
        model,
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `${COACH_SYSTEM_PROMPT}\n\nSCRIPT TO ANALYZE:\n"""\n${trimmed.slice(0, 6000)}\n"""`,
              },
            ],
          },
        ],
        config: {
          temperature: 0.15,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    written: { type: Type.STRING },
                    spoken: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    category: { type: Type.STRING },
                  },
                  required: ["written", "spoken", "reason", "category"],
                },
              },
              geminiStyleGuidance: { type: Type.STRING },
            },
            required: ["suggestions", "geminiStyleGuidance"],
          },
        },
      });

      const response = await Promise.race([
        responsePromise,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Pronunciation coach timed out")), timeoutMs)
        ),
      ]);

      const rawText = response.text?.trim() || "{}";
      const parsed = JSON.parse(rawText) as {
        suggestions?: unknown;
        geminiStyleGuidance?: unknown;
      };

      const suggestions = sanitizeCoachSuggestions(parsed.suggestions, trimmed);
      const geminiStyleGuidance =
        typeof parsed.geminiStyleGuidance === "string"
          ? parsed.geminiStyleGuidance.trim().slice(0, 340)
          : "";

      const result: PronunciationCoachResponse = {
        suggestions,
        geminiStyleGuidance,
        cached: false,
        model,
      };

      if (coachCache.size >= MAX_CACHE_ENTRIES) {
        const oldestKey = coachCache.keys().next().value;
        if (oldestKey) coachCache.delete(oldestKey);
      }
      coachCache.set(cacheKey, result);
      return result;
    } catch (err) {
      lastError = err;
    }
  }

  console.warn(
    "[pronunciationCoach] Falling back to deterministic normalizer:",
    lastError instanceof Error ? lastError.message : String(lastError)
  );
  return { suggestions: [], geminiStyleGuidance: "" };
}
