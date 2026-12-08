import test from "node:test";
import assert from "node:assert/strict";
import {
  SESSION_MAX_AGE_SECONDS,
  createSessionToken,
  isPasscodeConfigured,
  isPasscodeRequired,
  isRequestAuthenticated,
  verifyPasscode,
  verifySessionToken,
} from "./studioAuth";

test("verifyPasscode compares configured passcode cleanly and rejects blanks", () => {
  const env = { STUDIO_PASSCODE: "tala-2026" };
  assert.equal(isPasscodeConfigured(env), true);
  assert.equal(verifyPasscode("tala-2026", env), true);
  assert.equal(verifyPasscode("  tala-2026  ", env), true);
  assert.equal(verifyPasscode("wrong", env), false);
  assert.equal(verifyPasscode("", env), false);
  assert.equal(verifyPasscode("tala-2026", {}), false);
});

test("createSessionToken and verifySessionToken enforce expiry and HMAC integrity", () => {
  const env = {
    STUDIO_PASSCODE: "secret-pass",
    STUDIO_AUTH_SECRET: "signing-key-123",
  };
  const now = 1_700_000_000_000;
  const token = createSessionToken(now, env);

  assert.equal(verifySessionToken(token, now + 1000, env), true);
  assert.equal(
    verifySessionToken(token, now + SESSION_MAX_AGE_SECONDS * 1000 + 1, env),
    false
  );

  // Tamper signature
  const [v, exp, sig] = token.split(".");
  const tampered = `${v}.${exp}.${sig.slice(0, -2)}aa`;
  assert.equal(verifySessionToken(tampered, now + 1000, env), false);

  // Wrong signing secret
  assert.equal(
    verifySessionToken(token, now + 1000, {
      STUDIO_PASSCODE: "secret-pass",
      STUDIO_AUTH_SECRET: "different-key",
    }),
    false
  );
});

test("isRequestAuthenticated fails closed in production and opens in dev without passcode", () => {
  assert.equal(isPasscodeRequired({ NODE_ENV: "development" }), false);
  assert.equal(isRequestAuthenticated(undefined, { NODE_ENV: "development" }), true);

  // Production without STUDIO_PASSCODE must fail closed
  assert.equal(isPasscodeRequired({ NODE_ENV: "production" }), true);
  assert.equal(isRequestAuthenticated(undefined, { NODE_ENV: "production" }), false);

  const prodEnv = { NODE_ENV: "production", STUDIO_PASSCODE: "my-pin" };
  assert.equal(isRequestAuthenticated(undefined, prodEnv), false);

  const now = 1_700_000_000_000;
  const validToken = createSessionToken(now, prodEnv);
  assert.equal(isRequestAuthenticated(validToken, prodEnv, now + 500), true);
});
