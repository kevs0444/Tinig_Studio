import crypto from "node:crypto";

export const SESSION_COOKIE_NAME = "tinig_studio_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

type EnvLike = Record<string, string | undefined>;

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

function getSigningSecret(env: EnvLike = process.env): string {
  return env.STUDIO_AUTH_SECRET?.trim() || env.STUDIO_PASSCODE?.trim() || "";
}

export function isPasscodeConfigured(env: EnvLike = process.env): boolean {
  return Boolean(env.STUDIO_PASSCODE?.trim());
}

/**
 * In production, fail closed even if STUDIO_PASSCODE has not been configured yet.
 * In local development, allow unlocked access unless STUDIO_PASSCODE is explicitly set.
 */
export function isPasscodeRequired(env: EnvLike = process.env): boolean {
  return isPasscodeConfigured(env) || env.NODE_ENV === "production";
}

export function verifyPasscode(candidate: string, env: EnvLike = process.env): boolean {
  const configured = env.STUDIO_PASSCODE?.trim();
  const submitted = candidate.trim();
  if (!configured || !submitted) return false;
  return crypto.timingSafeEqual(sha256Buffer(submitted), sha256Buffer(configured));
}

export function createSessionToken(
  nowMs: number = Date.now(),
  env: EnvLike = process.env
): string {
  const secret = getSigningSecret(env);
  if (!secret) {
    throw new Error("Cannot sign session token without STUDIO_AUTH_SECRET or STUDIO_PASSCODE.");
  }
  const expiresAtMs = nowMs + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = `v1.${expiresAtMs}`;
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
  nowMs: number = Date.now(),
  env: EnvLike = process.env
): boolean {
  if (!token) return false;
  const secret = getSigningSecret(env);
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 3 || parts[0] !== "v1") return false;

  const expiresAtMs = Number(parts[1]);
  if (!Number.isFinite(expiresAtMs) || expiresAtMs <= nowMs) return false;

  const payload = `${parts[0]}.${parts[1]}`;
  const expectedSig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  const actualBuf = Buffer.from(parts[2], "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (actualBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function isRequestAuthenticated(
  cookieValue: string | undefined,
  env: EnvLike = process.env,
  nowMs: number = Date.now()
): boolean {
  if (!isPasscodeRequired(env)) return true;
  if (!isPasscodeConfigured(env)) return false;
  return verifySessionToken(cookieValue, nowMs, env);
}
