import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  isPasscodeConfigured,
  isPasscodeRequired,
  isRequestAuthenticated,
  verifyPasscode,
} from "@/lib/studioAuth";

export const runtime = "nodejs";

export async function GET() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  return NextResponse.json({
    locked: isPasscodeRequired(),
    configured: isPasscodeConfigured(),
    authenticated: isRequestAuthenticated(sessionCookie),
  });
}

export async function POST(request: Request) {
  if (!isPasscodeConfigured()) {
    return NextResponse.json(
      {
        error:
          "STUDIO_PASSCODE is not configured. Add STUDIO_PASSCODE in Vercel Environment Variables or .env.local.",
      },
      { status: 503 }
    );
  }

  let body: { passcode?: unknown } = {};
  try {
    body = (await request.json()) as { passcode?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  const candidate = typeof body.passcode === "string" ? body.passcode : "";
  if (!verifyPasscode(candidate)) {
    return NextResponse.json({ error: "Incorrect passcode." }, { status: 401 });
  }

  const token = createSessionToken();
  const response = NextResponse.json({ authenticated: true });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}
