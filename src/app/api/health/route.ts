import { NextResponse } from "next/server";
import { isPasscodeConfigured } from "@/lib/studioAuth";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    ok: true,
    hasApiKey: Boolean(process.env.GEMINI_API_KEY?.trim()),
    hasElevenLabsKey: Boolean(process.env.ELEVENLABS_API_KEY?.trim()),
    passcodeProtected: isPasscodeConfigured(),
  });
}
