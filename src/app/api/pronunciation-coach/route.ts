import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { analyzeScriptPronunciation } from "@/lib/pronunciationCoach";
import { SESSION_COOKIE_NAME, isRequestAuthenticated } from "@/lib/studioAuth";

export const runtime = "nodejs";
export const maxDuration = 30;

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

    const text = typeof body.text === "string" ? body.text.trim() : "";
    if (!text) {
      return NextResponse.json(
        { error: "Enter script text before scanning for pronunciation traps." },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json(
        {
          suggestions: [],
          geminiStyleGuidance: "",
          error: "GEMINI_API_KEY is not configured; using built-in deterministic rules only.",
        },
        { status: 200 }
      );
    }

    const result = await analyzeScriptPronunciation({
      apiKey,
      scriptText: text,
      timeoutMs: 9000,
    });

    return NextResponse.json(result);
  } catch (err: unknown) {
    console.error("[/api/pronunciation-coach] Failed:", err);
    return NextResponse.json(
      {
        suggestions: [],
        geminiStyleGuidance: "",
        error: "Pronunciation scan temporarily unavailable.",
      },
      { status: 200 }
    );
  }
}
