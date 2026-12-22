import assert from "node:assert/strict";
import test from "node:test";
import { parseApiJson } from "./safeJson";

test("parseApiJson parses valid JSON payloads cleanly", async () => {
  const res = new Response(JSON.stringify({ ok: true, count: 3 }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
  const parsed = await parseApiJson<{ ok: boolean; count: number }>(res, "tts");
  assert.equal(parsed.fallbackError, null);
  assert.deepEqual(parsed.data, { ok: true, count: 3 });
});

test("parseApiJson handles Vercel 504 plain-text deployment timeout without throwing", async () => {
  const res = new Response(
    "An error occurred with your deployment\n\nFUNCTION_INVOCATION_TIMEOUT",
    {
      status: 504,
      headers: { "Content-Type": "text/plain" },
    }
  );
  const parsed = await parseApiJson<{ audioBase64?: string }>(res, "voice synthesis");
  assert.equal(parsed.data, null);
  assert.ok(parsed.fallbackError);
  assert.match(parsed.fallbackError, /timed out/i);
});

test("parseApiJson handles Vercel 500 plain-text deployment error without throwing", async () => {
  const res = new Response("An error occurred with your deployment", {
    status: 500,
    headers: { "Content-Type": "text/plain" },
  });
  const parsed = await parseApiJson<{ error?: string }>(res, "voice synthesis");
  assert.equal(parsed.data, null);
  assert.ok(parsed.fallbackError);
  assert.match(parsed.fallbackError, /HTTP 500/i);
});

test("parseApiJson handles 413 payload-too-large plain text cleanly", async () => {
  const res = new Response("FUNCTION_PAYLOAD_TOO_LARGE", {
    status: 413,
    headers: { "Content-Type": "text/plain" },
  });
  const parsed = await parseApiJson<{ audioBase64?: string }>(res, "voice synthesis");
  assert.equal(parsed.data, null);
  assert.ok(parsed.fallbackError);
  assert.match(parsed.fallbackError, /payload limit/i);
});

test("parseApiJson handles empty bodies without throwing", async () => {
  const res = new Response("", { status: 502 });
  const parsed = await parseApiJson<Record<string, unknown>>(res, "topics sync");
  assert.equal(parsed.data, null);
  assert.ok(parsed.fallbackError);
  assert.match(parsed.fallbackError, /HTTP 502/i);
});
