import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  DEFAULT_ELEVENLABS_VOICE_ID,
  estimateElevenLabsDurationFromAlignment,
  mapPaceToElevenLabsSpeed,
} from "@/lib/elevenLabs";
import { SESSION_COOKIE_NAME, isRequestAuthenticated } from "@/lib/studioAuth";
import type { PaceOption } from "@/data/scriptData";
import type { ElevenLabsLanguageCode, ElevenLabsModelId } from "@/types";
import { encodeWavToMp3 } from "@/utils/mp3Encoder";

export const runtime = "nodejs";
export const maxDuration = 60;

interface ServerVoiceMapping {
  prebuiltVoice: "Puck" | "Charon" | "Kore" | "Fenrir" | "Zephyr";
  baseStyle: string;
}

const VOICE_MAP: Record<string, ServerVoiceMapping> = {
  "fil-PH-Studio-Juan": {
    prebuiltVoice: "Puck",
    baseStyle:
      "Speak in natural Filipino (Tagalog, Philippines accent, fil-PH) with an upbeat, charismatic young male creator host voice, energetic yet articulate for videos and voiceovers.",
  },
  "fil-PH-Standard-C": {
    prebuiltVoice: "Charon",
    baseStyle:
      "Speak in natural Filipino (Tagalog, Philippines accent, fil-PH) with a clear, warm, steady male narrator voice. Pronounce Tagalog words authentically and handle English proper nouns naturally without losing Filipino cadence.",
  },
  "fil-PH-Standard-D": {
    prebuiltVoice: "Fenrir",
    baseStyle:
      "Speak in natural Filipino (Tagalog, Philippines accent, fil-PH) with a deep, authoritative, resonant male broadcast narrator voice. Crisp Tagalog articulation and confident pacing.",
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

async function synthesizeWithRetry(params: {
  ai: GoogleGenAI;
  text: string;
  voiceName: ServerVoiceMapping["prebuiltVoice"];
  style: string;
}) {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await params.ai.models.generateContent({
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: params.text,
                speechMetadata: {
                  style: params.style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: params.voiceName,
              },
            },
          },
        },
      });
      return response;
    } catch (err: unknown) {
      lastError = err;
      const status = (err as { status?: number })?.status;
      // Only retry transient 5xx / network errors
      if (attempt === 0 && (!status || status >= 500)) {
        await new Promise((resolve) => setTimeout(resolve, 600));
        continue;
      }
      throw err;
    }
  }
  throw lastError;
}

async function handleElevenLabsSynthesis(params: {
  rawText: string;
  paceKey: PaceOption;
  body: Record<string, unknown>;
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

  const languageCode: ElevenLabsLanguageCode =
    params.body.languageCode === "en" || params.body.languageCode === "auto"
      ? params.body.languageCode
      : "tl";

  const speed = mapPaceToElevenLabsSpeed(params.paceKey);

  const payload: Record<string, unknown> = {
    text: params.rawText,
    model_id: modelId,
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
      speed,
    },
  };
  if (languageCode !== "auto") {
    payload.language_code = languageCode;
  }

  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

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

    if (body.provider === "elevenlabs") {
      return await handleElevenLabsSynthesis({ rawText, paceKey, body });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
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

    const styleParts = [
      voiceProfile.baseStyle,
      PACE_INSTRUCTIONS[paceKey],
      customStyle,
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

    const response = await synthesizeWithRetry({
      ai: ttsAi,
      text: rawText,
      voiceName: voiceProfile.prebuiltVoice,
      style: styleParts.join(" "),
    });

    const part = response.candidates?.[0]?.content?.parts?.[0];
    const base64Audio = part?.inlineData?.data;

    if (!base64Audio) {
      return NextResponse.json(
        { error: "The speech engine returned an empty audio payload. Please try again." },
        { status: 502 }
      );
    }

    const wavBuffer = Buffer.from(base64Audio, "base64");
    const encoded = encodeWavToMp3(
      new Uint8Array(wavBuffer.buffer, wavBuffer.byteOffset, wavBuffer.byteLength),
      128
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
      voiceId: resolvedVoiceId,
      voiceLabel: resolvedVoiceId,
      prebuiltVoice: voiceProfile.prebuiltVoice,
      sampleRate: encoded.sampleRate,
      bitrateKbps: encoded.bitrateKbps,
      durationSeconds: encoded.durationSeconds,
      byteLength: encoded.mp3Bytes.byteLength,
      wavByteLength: wavBuffer.length,
      peaks: encoded.peaks,
    });
  } catch (err: unknown) {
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
          error:
            "Rate limit reached for speech synthesis. Please wait a moment before trying again.",
        },
        { status: 429 }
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
