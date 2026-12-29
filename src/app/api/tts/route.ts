import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  DEFAULT_ELEVENLABS_VOICE_ID,
  applyDynamicElevenLabsProsody,
  estimateElevenLabsDurationFromAlignment,
  getElevenLabsVoiceSettings,
} from "@/lib/elevenLabs";
import {
  analyzeScriptProfile,
  applyPronunciationRules,
  hasTagalogContext,
  hasTaglishMix,
  normalizeTaglishForTtsDetailed,
  parseCustomPronunciationOverrides,
  type ScriptProfile,
} from "@/lib/taglishNormalizer";
import {
  analyzeScriptPronunciation,
  buildSafeCoachReplacements,
} from "@/lib/pronunciationCoach";
import { SESSION_COOKIE_NAME, isRequestAuthenticated } from "@/lib/studioAuth";
import {
  GEMINI_TTS_MODELS,
  resolveGeminiModelCandidates,
  type GeminiTtsModelConfig,
  type TtsFailureCode,
} from "@/lib/ttsModels";
import type { PaceOption, TargetDurationSeconds } from "@/data/scriptData";
import type {
  AppliedPronunciationFix,
  ElevenLabsLanguageCode,
  ElevenLabsModelId,
  ElevenLabsTaglishMode,
  PronunciationRule,
} from "@/types";
import { encodeWavToMp3 } from "@/utils/mp3Encoder";
import {
  buildTargetDurationInstruction,
  computeMeasuredElevenLabsSpeed,
  countWords,
  estimateScriptDuration,
} from "@/utils/scriptUtils";

export const runtime = "nodejs";
export const maxDuration = 60;

interface ServerVoiceMapping {
  prebuiltVoice: "Orus" | "Alnilam" | "Puck" | "Charon" | "Kore" | "Fenrir" | "Zephyr";
  baseStyle: string;
  defaultBroadcastWarmth: boolean;
}

const TAGALOG_PHONETICS_BASE =
  "Speak as a single fluent native Metro Manila Filipino (fil-PH) speaker. Tagalog must flow effortlessly with pure 5-vowel values (a-e-i-o-u, zero American diphthong drawl), crisp unaspirated p/t/k stops, light tapped Filipino r, natural syllable-timed Tagalog rhythm, authentic 'mga' as 'ma-nga' and 'ng' as 'nang', connected Tagalog iy/uw glides (e.g., 'siyam' as one smooth syllable 'syam' never 'si-yam', 'kuwatro' as 'kwatro', 'siyete' as 'syete', 'tuwing' as 'twing'), and clean glottal stops. For Philippine Spanish loanwords, religious terms, and place names, use authentic Filipino-Spanish pronunciation: 'll' as 'ly' (e.g., 'Misa de Gallo' as 'Misa de Galyo', 'calle' as 'kalye'), 'ñ' as 'ny' ('Santo Niño' as 'Santo Ninyo', 'Malacañang' as 'Malakanyang'), 'qu' as 'k' ('Quiapo' as 'Kyapo', 'Quezon' as 'Kezon'), 'j' as soft 'h' ('Jose' as 'Hose', 'San Juan' as 'San Hwan'), and 'ch' as 'ts' ('Noche Buena' as 'Notse Bwena'). When English words or phrases appear (Pinoy Taglish), NEVER switch into an American or British accent—keep the exact same Filipino speaker speaking natural educated Philippine English with consistent Tagalog-English cadence, smooth Taglish affixes (nag-, mag-, i-, na-), and natural stress.";

const TAGLISH_CODE_SWITCH_RULE =
  "This script mixes Tagalog and English (Pinoy Taglish). Blend Tagalog linkers and English words in one continuous Metro Manila Filipino voice without changing accent or vocal timbre on English clauses.";

const VOICE_MAP: Record<string, ServerVoiceMapping> = {
  "fil-PH-Studio-Juan": {
    prebuiltVoice: "Orus",
    defaultBroadcastWarmth: true,
    baseStyle: `${TAGALOG_PHONETICS_BASE} Deliver as Juan, a fluent, charismatic Metro Manila Filipino creator host and broadcaster—warm chesty mid-baritone resonance, effortless Tagalog fluency, natural Pinoy Taglish flow, and engaging hook energy.`,
  },
  "fil-PH-Pinoy-Deep": {
    prebuiltVoice: "Alnilam",
    defaultBroadcastWarmth: true,
    baseStyle: `${TAGALOG_PHONETICS_BASE} Deliver like a seasoned, slightly deeper Metro Manila documentary broadcaster—steady, warm, trustworthy, and resonant.`,
  },
  "fil-PH-Standard-C": {
    prebuiltVoice: "Charon",
    defaultBroadcastWarmth: false,
    baseStyle: `${TAGALOG_PHONETICS_BASE} Deliver with a clear, warm, steady male narrator voice for everyday Filipino storytelling.`,
  },
  "fil-PH-Standard-D": {
    prebuiltVoice: "Fenrir",
    defaultBroadcastWarmth: true,
    baseStyle: `${TAGALOG_PHONETICS_BASE} Deliver with a deep, authoritative, resonant male broadcast anchor voice with crisp articulation and poised pacing.`,
  },
  "fil-PH-Male-Kuya": {
    prebuiltVoice: "Puck",
    defaultBroadcastWarmth: false,
    baseStyle: `${TAGALOG_PHONETICS_BASE} Deliver as a distinct young adult Filipino male character speaking realistic everyday Metro Manila Tagalog dialogue—natural emotion, grounded pacing, crisp clarity.`,
  },
  "fil-PH-Female-Ate": {
    prebuiltVoice: "Kore",
    defaultBroadcastWarmth: true,
    baseStyle: `${TAGALOG_PHONETICS_BASE} Deliver as a warm, gentle, caring Filipina (Ate, Nanay, or heartfelt letter reader)—pure native Tagalog vowels, soft tender resonance, sincere emotional depth.`,
  },
  "fil-PH-Female-Tala": {
    prebuiltVoice: "Zephyr",
    defaultBroadcastWarmth: false,
    baseStyle: `${TAGALOG_PHONETICS_BASE} Deliver as a bright, youthful Filipina character speaking clear, natural Metro Manila Tagalog dialogue with authentic warmth.`,
  },
};

const PACE_INSTRUCTIONS: Record<PaceOption, string> = {
  measured:
    "Use a measured, slightly slower documentary pace with deliberate pauses between sentences.",
  natural:
    "Use a natural, well-paced conversational broadcast speed with clean sentence phrasing.",
  brisk:
    "Use a crisp, energetic, slightly brisk short-form video pacing while keeping every syllable clear.",
};

const ROUTE_BUDGET_MS = 52_000;

class SynthesisTimeoutError extends Error {
  status = 504;
  constructor(message: string) {
    super(message);
    this.name = "SynthesisTimeoutError";
  }
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, label: string): Promise<T> {
  if (timeoutMs <= 0) {
    return Promise.reject(
      new SynthesisTimeoutError(`Voice synthesis timed out during ${label}.`)
    );
  }
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new SynthesisTimeoutError(`Voice synthesis timed out during ${label}.`));
    }, timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

class ModelAttemptError extends Error {
  status: number;
  failedModel: string;
  failureCode: TtsFailureCode;
  constructor(
    message: string,
    status: number,
    failedModel: string,
    failureCode: TtsFailureCode
  ) {
    super(message);
    this.name = "ModelAttemptError";
    this.status = status;
    this.failedModel = failedModel;
    this.failureCode = failureCode;
  }
}

async function synthesizeWithRetry(params: {
  ai: GoogleGenAI;
  text: string;
  voiceName: ServerVoiceMapping["prebuiltVoice"];
  style: string;
  deadlineMs: number;
  candidates: GeminiTtsModelConfig[];
  strictModel?: boolean;
}) {
  if (params.candidates.length === 0) {
    const err = new Error(
      "All Gemini TTS models were skipped or rate-limited for this take."
    ) as Error & { status?: number };
    err.status = 429;
    throw err;
  }

  let lastError: unknown;
  const skippedReasons: Array<{ model: string; reason: "rate limit" | "timeout" | "unavailable" }> = [];
  for (let mIdx = 0; mIdx < params.candidates.length; mIdx += 1) {
    const modelCfg = params.candidates[mIdx];
    const model = modelCfg.id;
    const hasNextModel = !params.strictModel && mIdx < params.candidates.length - 1;
    for (let attempt = 0; attempt < 2; attempt++) {
      const remainingMs = params.deadlineMs - Date.now();
      if (remainingMs < 6_000) {
        if (params.strictModel) {
          throw new ModelAttemptError(
            `${model} timed out before finishing.`,
            504,
            model,
            "timeout"
          );
        }
        throw (
          lastError ??
          new SynthesisTimeoutError(
            "Voice synthesis timed out before completing. Try a shorter script or Beat Breakdown."
          )
        );
      }
      // Give the primary model a fair 24s window and reserve room for at least one fallback model.
      const maxPerAttempt = mIdx === 0 ? 24_000 : 18_000;
      const attemptTimeoutMs = hasNextModel
        ? Math.min(maxPerAttempt, Math.max(6_000, remainingMs - 10_000))
        : Math.max(5_000, remainingMs - 2_000);
      const controller = new AbortController();
      try {
        const response = await withTimeout(
          params.ai.models.generateContent({
            model,
            contents: [
              {
                role: "user",
                parts: [
                  modelCfg.useSpeechMetadata
                    ? {
                        text: params.text,
                        speechMetadata: {
                          style: params.style,
                        },
                      }
                    : {
                        text: `${params.style}\n\n${params.text}`,
                      },
                ],
              },
            ],
            config: {
              responseModalities: ["AUDIO"],
              abortSignal: controller.signal,
              speechConfig: {
                languageCode: "fil-PH",
                voiceConfig: {
                  prebuiltVoiceConfig: {
                    voiceName: params.voiceName,
                  },
                },
              },
            },
          }),
          attemptTimeoutMs,
          model
        );
        return { response, modelUsed: model, skippedReasons };
      } catch (err: unknown) {
        controller.abort();
        lastError = err;
        if (err instanceof SynthesisTimeoutError) {
          if (params.strictModel) {
            throw new ModelAttemptError(
              `${model} timed out while generating this segment.`,
              504,
              model,
              "timeout"
            );
          }
          // Move on to a faster fallback model immediately if one remains and budget allows.
          if (hasNextModel && params.deadlineMs - Date.now() >= 8_000) {
            skippedReasons.push({ model, reason: "timeout" });
            break;
          }
          throw err;
        }
        const status = (err as { status?: number })?.status;
        const msg = (err as { message?: string })?.message || "";
        // Move to next Gemini TTS model on rate limit / not found / unsupported field.
        if (status === 429 || status === 404 || status === 400 || msg.includes("RESOURCE_EXHAUSTED")) {
          const isRateLimit = status === 429 || msg.includes("RESOURCE_EXHAUSTED");
          if (params.strictModel) {
            throw new ModelAttemptError(
              isRateLimit
                ? `${model} reached its rate limit.`
                : `${model} is currently unavailable.`,
              isRateLimit ? 429 : 503,
              model,
              isRateLimit ? "rate_limit" : "unavailable"
            );
          }
          skippedReasons.push({ model, reason: isRateLimit ? "rate limit" : "unavailable" });
          break;
        }
        // Retry once on transient 5xx / network errors if enough budget remains.
        if (attempt === 0 && (!status || status >= 500) && params.deadlineMs - Date.now() >= 12_000) {
          await new Promise((resolve) => setTimeout(resolve, 600));
          continue;
        }
        throw err;
      }
    }
  }
  throw lastError;
}

function parseCustomRules(raw: unknown): PronunciationRule[] {
  if (!Array.isArray(raw)) return [];
  const rules: PronunciationRule[] = [];
  for (let i = 0; i < raw.length && rules.length < 100; i += 1) {
    const item = raw[i];
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const written = typeof rec.written === "string" ? rec.written.trim().slice(0, 64) : "";
    const spoken = typeof rec.spoken === "string" ? rec.spoken.trim().slice(0, 80) : "";
    if (!written || !spoken) continue;
    rules.push({
      id: typeof rec.id === "string" ? rec.id : `custom-${i}`,
      written,
      spoken,
      note: typeof rec.note === "string" ? rec.note.trim().slice(0, 140) : undefined,
      tagalogOnly: Boolean(rec.tagalogOnly),
      caseSensitive: Boolean(rec.caseSensitive),
      enabled: rec.enabled !== false,
    });
  }
  return rules;
}

async function handleElevenLabsSynthesis(params: {
  rawText: string;
  paceKey: PaceOption;
  targetDurationSeconds: TargetDurationSeconds | null;
  body: Record<string, unknown>;
  appliedPronunciationFixes: AppliedPronunciationFix[];
  pronunciationCoachGuidance: string;
  scriptProfile: ScriptProfile | null;
  deadlineMs?: number;
}) {
  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "ElevenLabs synthesis requires ELEVENLABS_API_KEY to be configured in Vercel Environment Variables or .env.local.",
      },
      { status: 503 }
    );
  }

  const rawVoiceId =
    typeof params.body.voiceId === "string" ? params.body.voiceId.trim() : "";
  const voiceId = /^[A-Za-z0-9_-]{6,64}$/.test(rawVoiceId)
    ? rawVoiceId
    : DEFAULT_ELEVENLABS_VOICE_ID;
  const voiceLabel =
    typeof params.body.voiceLabel === "string" && params.body.voiceLabel.trim()
      ? params.body.voiceLabel.trim().slice(0, 80)
      : voiceId;

  const modelId: ElevenLabsModelId =
    params.body.elevenLabsModel === "eleven_multilingual_v2"
      ? "eleven_multilingual_v2"
      : "eleven_v3";

  const taglishModeParam = params.body.taglishMode;
  const languageCodeParam: ElevenLabsLanguageCode =
    params.body.languageCode === "en" || params.body.languageCode === "auto"
      ? params.body.languageCode
      : "tl";
  const resolvedMode: ElevenLabsTaglishMode | ElevenLabsLanguageCode =
    taglishModeParam === "taglish" ||
    taglishModeParam === "tagalog" ||
    taglishModeParam === "english_ph" ||
    taglishModeParam === "auto"
      ? taglishModeParam
      : languageCodeParam;

  const baseTuned = getElevenLabsVoiceSettings(resolvedMode, params.paceKey);
  const tuned = params.scriptProfile
    ? applyDynamicElevenLabsProsody(baseTuned, params.scriptProfile)
    : baseTuned;
  if (params.targetDurationSeconds) {
    const estSeconds = estimateScriptDuration(params.rawText, params.paceKey);
    tuned.voiceSettings.speed = computeMeasuredElevenLabsSpeed(
      tuned.voiceSettings.speed,
      estSeconds,
      params.targetDurationSeconds
    );
  }

  const payload: Record<string, unknown> = {
    text: params.rawText,
    model_id: modelId,
    voice_settings: tuned.voiceSettings,
  };
  if (tuned.languageCode) {
    payload.language_code = tuned.languageCode;
  }

  const elTimeoutMs = params.deadlineMs
    ? Math.max(4_000, Math.min(35_000, params.deadlineMs - Date.now() - 2_000))
    : 35_000;

  let response: Response;
  try {
    response = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(elTimeoutMs),
      }
    );
  } catch (err: unknown) {
    const errName = (err as { name?: string })?.name;
    if (errName === "TimeoutError" || errName === "AbortError") {
      throw new SynthesisTimeoutError("Voice synthesis timed out during ElevenLabs request.");
    }
    throw err;
  }

  if (!response.ok) {
    const errBody = await response.text().catch(() => "");
    if (response.status === 401) {
      return NextResponse.json(
        { error: "ElevenLabs API key authorization failed. Check ELEVENLABS_API_KEY." },
        { status: 401 }
      );
    }
    if (response.status === 402 || errBody.includes("quota_exceeded")) {
      return NextResponse.json(
        {
          error:
            "ElevenLabs character quota exceeded. Switch to Gemini TTS or top up your ElevenLabs credits.",
        },
        { status: 402 }
      );
    }
    if (response.status === 429) {
      return NextResponse.json(
        { error: "ElevenLabs rate limit reached. Please wait a moment and try again." },
        { status: 429 }
      );
    }

    console.error("[/api/tts] ElevenLabs failed:", response.status, errBody.slice(0, 240));
    return NextResponse.json(
      { error: `ElevenLabs synthesis failed (${response.status}). Please retry or try another voice.` },
      { status: response.status >= 400 && response.status < 600 ? response.status : 502 }
    );
  }

  const data = (await response.json()) as {
    audio_base64?: string;
    alignment?: { character_end_times_seconds?: unknown };
  };

  const audioBase64 = data.audio_base64;
  if (!audioBase64) {
    return NextResponse.json(
      { error: "ElevenLabs returned an empty audio payload. Please try again." },
      { status: 502 }
    );
  }

  if (audioBase64.length > 4_000_000) {
    return NextResponse.json(
      {
        error:
          "Rendered audio exceeds the serverless payload limit. Split the script into shorter beats and synthesize in parts.",
      },
      { status: 413 }
    );
  }

  const mp3ByteLength = Buffer.from(audioBase64, "base64").byteLength;
  const durationSeconds = estimateElevenLabsDurationFromAlignment(
    data.alignment,
    params.rawText,
    params.paceKey
  );
  const estimatedWavByteLength = Math.max(
    mp3ByteLength,
    Math.round(durationSeconds * 44100 * 2) + 44
  );

  return NextResponse.json({
    audioBase64,
    mimeType: "audio/mpeg",
    provider: "elevenlabs",
    voiceId,
    voiceLabel,
    prebuiltVoice: voiceId,
    sampleRate: 44100,
    bitrateKbps: 128,
    durationSeconds,
    byteLength: mp3ByteLength,
    wavByteLength: estimatedWavByteLength,
    appliedPronunciationFixes: params.appliedPronunciationFixes,
    pronunciationCoachGuidance: params.pronunciationCoachGuidance || undefined,
  });
}

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!isRequestAuthenticated(sessionCookie)) {
      return NextResponse.json(
        { error: "Studio is locked. Please unlock with your passcode." },
        { status: 401 }
      );
    }

    let body: Record<string, unknown> = {};
    try {
      body = (await request.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON request body." }, { status: 400 });
    }

    const rawText = typeof body.text === "string" ? body.text.trim() : "";
    if (!rawText) {
      return NextResponse.json(
        { error: "Script text cannot be empty. Enter at least one sentence to synthesize." },
        { status: 400 }
      );
    }
    if (rawText.length > 8000) {
      return NextResponse.json(
        {
          error:
            "Script exceeds the 8,000-character limit per take. Split it into shorter segments.",
        },
        { status: 400 }
      );
    }

    const paceKey: PaceOption =
      body.pace === "measured" || body.pace === "brisk" ? body.pace : "natural";
    const rawTarget = Number(body.targetDurationSeconds);
    const targetDurationSeconds: TargetDurationSeconds | null =
      rawTarget === 30 || rawTarget === 60 || rawTarget === 90 || rawTarget === 120
        ? (rawTarget as TargetDurationSeconds)
        : null;
    const autoTaglish = body.autoTaglish !== false;
    // Only invoke the extra AI Pronunciation Coach LLM call during synthesis when explicitly opted in,
    // so normal generation doesn't double-spend Gemini RPM/RPD quota.
    const autoPronunciationCoach = body.autoPronunciationCoach === true && autoTaglish;
    const customRules = parseCustomRules(body.customPronunciationRules);
    const rawPronunciationNotes =
      typeof body.pronunciationNotes === "string"
        ? body.pronunciationNotes.trim().slice(0, 400)
        : "";
    const noteOverrides = parseCustomPronunciationOverrides(rawPronunciationNotes);
    const scriptProfile = analyzeScriptProfile(rawText);
    const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || "";

    let ttsText = rawText;
    let appliedPronunciationFixes: AppliedPronunciationFix[] = [];
    let lexiconNotes: string[] = [];
    let coachStyleGuidance = "";

    if (autoTaglish) {
      const detailed = normalizeTaglishForTtsDetailed(rawText, {
        customRules: [...noteOverrides, ...customRules],
        includeBaselineLexicon: true,
      });
      ttsText = detailed.text;
      appliedPronunciationFixes = [...detailed.appliedFixes];
      lexiconNotes = [...detailed.lexiconNotes];
    } else if (customRules.length > 0 || noteOverrides.length > 0) {
      const customOnly = applyPronunciationRules(
        rawText,
        [...noteOverrides, ...customRules],
        hasTagalogContext(rawText),
        "lexicon"
      );
      ttsText = customOnly.text;
      appliedPronunciationFixes = [...customOnly.appliedFixes];
      lexiconNotes = [...customOnly.notes];
    }

    const routeDeadlineMs = Date.now() + ROUTE_BUDGET_MS;

    if (autoPronunciationCoach && geminiApiKey && routeDeadlineMs - Date.now() > 15_000) {
      const coachResult = await analyzeScriptPronunciation({
        apiKey: geminiApiKey,
        scriptText: rawText,
        timeoutMs: 4500,
      });
      coachStyleGuidance = coachResult.geminiStyleGuidance;

      // Apply AI coach phonetic rewrites ONLY for terms not already handled by user/baseline lexicon
      const alreadyHandled = new Set(
        appliedPronunciationFixes.map((f) => f.written.toLowerCase())
      );
      const safeCoachRules: PronunciationRule[] = buildSafeCoachReplacements(
        coachResult.suggestions
      )
        .filter((r) => !alreadyHandled.has(r.written.toLowerCase()))
        .map((r, idx) => ({
          id: `coach-${idx}`,
          written: r.written,
          spoken: r.spoken,
          note: r.note,
          enabled: true,
        }));

      if (safeCoachRules.length > 0) {
        const coachApplied = applyPronunciationRules(
          ttsText,
          safeCoachRules,
          hasTagalogContext(rawText),
          "ai_coach"
        );
        ttsText = coachApplied.text;
        appliedPronunciationFixes.push(...coachApplied.appliedFixes);
      }
    }

    if (body.provider === "elevenlabs") {
      return await handleElevenLabsSynthesis({
        rawText: ttsText,
        paceKey,
        targetDurationSeconds,
        body,
        appliedPronunciationFixes,
        pronunciationCoachGuidance: coachStyleGuidance,
        scriptProfile: autoTaglish ? scriptProfile : null,
        deadlineMs: routeDeadlineMs,
      });
    }

    const apiKey = geminiApiKey;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "Voice synthesis requires GEMINI_API_KEY to be configured in Vercel Environment Variables or .env.local.",
        },
        { status: 503 }
      );
    }

    const requestedVoiceId =
      typeof body.voiceId === "string" ? body.voiceId : "fil-PH-Studio-Juan";
    const voiceProfile = VOICE_MAP[requestedVoiceId] ?? VOICE_MAP["fil-PH-Studio-Juan"];
    const resolvedVoiceId = VOICE_MAP[requestedVoiceId]
      ? requestedVoiceId
      : "fil-PH-Studio-Juan";

    const customStyle =
      typeof body.style === "string" ? body.style.trim().slice(0, 450) : "";
    const pronunciationNotes =
      typeof body.pronunciationNotes === "string"
        ? body.pronunciationNotes.trim().slice(0, 400)
        : "";

    const combinedLexiconNotes = lexiconNotes.slice(0, 6).join("; ");

    const styleParts = [
      voiceProfile.baseStyle,
      PACE_INSTRUCTIONS[paceKey],
      targetDurationSeconds
        ? buildTargetDurationInstruction(targetDurationSeconds, countWords(rawText))
        : "",
      hasTaglishMix(rawText) ? TAGLISH_CODE_SWITCH_RULE : "",
      scriptProfile.dynamicStyleCue,
      customStyle,
      coachStyleGuidance ? `Dynamic phonetic coaching: ${coachStyleGuidance}` : "",
      combinedLexiconNotes ? `Lexicon stress cues: ${combinedLexiconNotes}` : "",
      pronunciationNotes
        ? `Follow these pronunciation notes carefully: ${pronunciationNotes}`
        : "",
    ].filter(Boolean);

    // Dedicated v1beta client required for Gemini 3.8 TTS speechMetadata & speechConfig.
    const ttsAi = new GoogleGenAI({
      apiKey,
      apiVersion: "v1beta",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const preferredModel =
      typeof body.preferredModel === "string" ? body.preferredModel.trim() : null;
    const excludeModels = Array.isArray(body.excludeModels)
      ? body.excludeModels.filter((m): m is string => typeof m === "string")
      : [];
    const strictModel = body.strictModel === true && Boolean(preferredModel);
    const modelCandidates = resolveGeminiModelCandidates({
      preferredModel,
      excludeModels,
      strictModel,
    });

    let response;
    let modelUsed = modelCandidates[0]?.id ?? GEMINI_TTS_MODELS[0].id;
    let skippedReasons: Array<{ model: string; reason: "rate limit" | "timeout" | "unavailable" }> = [];
    try {
      const result = await synthesizeWithRetry({
        ai: ttsAi,
        text: ttsText,
        voiceName: voiceProfile.prebuiltVoice,
        style: styleParts.join(" "),
        deadlineMs: routeDeadlineMs,
        candidates: modelCandidates,
        strictModel,
      });
      response = result.response;
      modelUsed = result.modelUsed;
      skippedReasons = result.skippedReasons;
    } catch (geminiErr: unknown) {
      // Never switch providers mid-take when the client locked a single Gemini model.
      if (strictModel) {
        throw geminiErr;
      }
      const gErr = geminiErr as { status?: number; message?: string };
      const isRateLimited =
        gErr?.status === 429 || (gErr?.message || "").includes("RESOURCE_EXHAUSTED");
      const isTimeout = geminiErr instanceof SynthesisTimeoutError || gErr?.status === 504;
      const canFallbackToElevenLabs =
        (isRateLimited || isTimeout) &&
        body.allowFallback !== false &&
        routeDeadlineMs - Date.now() >= 8_000 &&
        Boolean(process.env.ELEVENLABS_API_KEY?.trim());

      if (canFallbackToElevenLabs) {
        const fallbackVoiceId =
          typeof body.fallbackElevenLabsVoiceId === "string" &&
          body.fallbackElevenLabsVoiceId.trim()
            ? body.fallbackElevenLabsVoiceId.trim()
            : DEFAULT_ELEVENLABS_VOICE_ID;
        const fallbackResp = await handleElevenLabsSynthesis({
          rawText: ttsText,
          paceKey,
          targetDurationSeconds,
          body: {
            ...body,
            provider: "elevenlabs",
            voiceId: fallbackVoiceId,
          },
          appliedPronunciationFixes,
          pronunciationCoachGuidance: coachStyleGuidance,
          scriptProfile: autoTaglish ? scriptProfile : null,
          deadlineMs: routeDeadlineMs,
        });
        if (fallbackResp.ok) {
          const fallbackJson = (await fallbackResp.json()) as Record<string, unknown>;
          return NextResponse.json({
            ...fallbackJson,
            skippedModels: GEMINI_TTS_MODELS.map((m) => m.id),
            fallbackNotice: isTimeout
              ? "Gemini TTS timed out — automatically switched to ElevenLabs."
              : "Gemini TTS reached its rate limit — automatically switched to ElevenLabs.",
          });
        }
      }
      throw geminiErr;
    }

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const base64Audio = part?.inlineData?.data;

    if (!base64Audio) {
      return NextResponse.json(
        { error: "The speech engine returned an empty audio payload. Please try again." },
        { status: 502 }
      );
    }

    const wavBuffer = Buffer.from(base64Audio, "base64");
    const broadcastWarmth =
      typeof body.broadcastWarmth === "boolean"
        ? body.broadcastWarmth
        : voiceProfile.defaultBroadcastWarmth;
    const encoded = encodeWavToMp3(
      new Uint8Array(wavBuffer.buffer, wavBuffer.byteOffset, wavBuffer.byteLength),
      128,
      { broadcastWarmth }
    );
    const mp3Base64 = Buffer.from(
      encoded.mp3Bytes.buffer,
      encoded.mp3Bytes.byteOffset,
      encoded.mp3Bytes.byteLength
    ).toString("base64");

    if (mp3Base64.length > 4_000_000) {
      return NextResponse.json(
        {
          error:
            "Rendered audio exceeds the serverless payload limit. Split the script into shorter beats and synthesize in parts.",
        },
        { status: 413 }
      );
    }

    return NextResponse.json({
      audioBase64: mp3Base64,
      mimeType: "audio/mpeg",
      provider: "gemini",
      modelUsed,
      voiceId: resolvedVoiceId,
      voiceLabel: resolvedVoiceId,
      prebuiltVoice: voiceProfile.prebuiltVoice,
      sampleRate: encoded.sampleRate,
      bitrateKbps: encoded.bitrateKbps,
      durationSeconds: encoded.durationSeconds,
      byteLength: encoded.mp3Bytes.byteLength,
      wavByteLength: wavBuffer.length,
      peaks: encoded.peaks,
      appliedPronunciationFixes,
      pronunciationCoachGuidance: coachStyleGuidance || undefined,
      skippedModels:
        skippedReasons.length > 0 ? skippedReasons.map((s) => s.model) : undefined,
      fallbackNotice:
        skippedReasons.length > 0
          ? `Switched from ${skippedReasons.map((s) => `${s.model} (${s.reason})`).join(", ")} to ${modelUsed}.`
          : undefined,
    });
  } catch (err: unknown) {
    if (err instanceof ModelAttemptError) {
      return NextResponse.json(
        {
          error: err.message,
          failedModel: err.failedModel,
          failureCode: err.failureCode,
        },
        { status: err.status }
      );
    }
    const errorObj = err as { status?: number; message?: string };
    const status = typeof errorObj?.status === "number" ? errorObj.status : 500;
    const rawMessage = errorObj?.message || "Unexpected error during voice synthesis.";

    if (status === 403 || rawMessage.includes("API_KEY_INVALID")) {
      return NextResponse.json(
        {
          error:
            "API key authorization failed. Check your GEMINI_API_KEY in Vercel Environment Variables or .env.local.",
        },
        { status: 403 }
      );
    }
    if (status === 429 || rawMessage.includes("RESOURCE_EXHAUSTED")) {
      return NextResponse.json(
        {
          error: `All Gemini TTS models (${GEMINI_TTS_MODELS.map((m) => m.id).join(", ")}) hit their rate limit right now. Wait ~60 seconds or switch to Beat Breakdown.`,
        },
        { status: 429 }
      );
    }

    if (err instanceof SynthesisTimeoutError || status === 504) {
      return NextResponse.json(
        {
          error:
            "Voice synthesis timed out before finishing. Try a shorter script, switch to Beat Breakdown, or retry.",
        },
        { status: 504 }
      );
    }

    console.error("[/api/tts] Synthesis failed:", rawMessage);
    return NextResponse.json(
      {
        error: "Voice synthesis failed. Please retry or adjust the script length.",
      },
      { status: status >= 400 && status < 600 ? status : 500 }
    );
  }
}
