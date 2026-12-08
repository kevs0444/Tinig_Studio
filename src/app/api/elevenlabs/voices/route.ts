import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, isRequestAuthenticated } from "@/lib/studioAuth";
import { sortElevenLabsVoices } from "@/lib/elevenLabs";
import type { ElevenLabsSubscriptionInfo, ElevenLabsVoiceItem } from "@/types";

export const runtime = "nodejs";

interface RawElevenLabsVoice {
  voice_id?: string;
  name?: string;
  category?: string;
  description?: string;
  preview_url?: string;
  labels?: {
    accent?: string;
    gender?: string;
    description?: string;
  };
}

export async function GET() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!isRequestAuthenticated(sessionCookie)) {
    return NextResponse.json(
      { error: "Studio is locked. Please unlock with your passcode." },
      { status: 401 }
    );
  }

  const apiKey = process.env.ELEVENLABS_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json({
      configured: false,
      voices: [],
      subscription: null,
    });
  }

  try {
    const headers = { "xi-api-key": apiKey };
    const [voicesRes, subRes] = await Promise.all([
      fetch("https://api.elevenlabs.io/v1/voices", { headers, cache: "no-store" }),
      fetch("https://api.elevenlabs.io/v1/user/subscription", { headers, cache: "no-store" }),
    ]);

    if (!voicesRes.ok) {
      const errText = await voicesRes.text().catch(() => "");
      return NextResponse.json(
        {
          configured: true,
          voices: [],
          subscription: null,
          error:
            voicesRes.status === 401
              ? "ElevenLabs API key is invalid or expired."
              : `Unable to load ElevenLabs voices (${voicesRes.status}). ${errText.slice(0, 120)}`,
        },
        { status: voicesRes.status === 401 ? 401 : 502 }
      );
    }

    const voicesJson = (await voicesRes.json()) as { voices?: RawElevenLabsVoice[] };
    const normalized: ElevenLabsVoiceItem[] = (voicesJson.voices ?? [])
      .filter((v): v is RawElevenLabsVoice & { voice_id: string; name: string } =>
        Boolean(v.voice_id && v.name)
      )
      .map((v) => {
        const category = v.category || "premade";
        return {
          id: v.voice_id,
          name: v.name,
          category,
          accent: v.labels?.accent,
          gender: v.labels?.gender,
          description: v.labels?.description || v.description?.slice(0, 110),
          previewUrl: v.preview_url,
          isCustom: category !== "premade",
        };
      });

    let subscription: ElevenLabsSubscriptionInfo | null = null;
    if (subRes.ok) {
      const sub = (await subRes.json()) as {
        tier?: string;
        character_count?: number;
        character_limit?: number;
        status?: string;
      };
      const characterCount = Number(sub.character_count ?? 0);
      const characterLimit = Number(sub.character_limit ?? 0);
      subscription = {
        tier: sub.tier || "free",
        characterCount,
        characterLimit,
        remainingCharacters: Math.max(0, characterLimit - characterCount),
        status: sub.status || "active",
      };
    }

    return NextResponse.json({
      configured: true,
      voices: sortElevenLabsVoices(normalized),
      subscription,
    });
  } catch (err: unknown) {
    console.error("[/api/elevenlabs/voices] Failed:", err);
    return NextResponse.json(
      { configured: true, voices: [], subscription: null, error: "Failed to contact ElevenLabs API." },
      { status: 502 }
    );
  }
}
