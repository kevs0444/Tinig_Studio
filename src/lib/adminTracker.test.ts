import test from "node:test";
import assert from "node:assert/strict";
import {
  SEVEN_DAYS_MS,
  clampPercent,
  computeResetTimestampFromRemaining,
  createDefaultGptAccounts,
  getCountdownParts,
  normalizeStoredAccounts,
} from "./adminTracker";

test("createDefaultGptAccounts initializes two 7-day trackers at 0%", () => {
  const now = 1_700_000_000_000;
  const accounts = createDefaultGptAccounts(now);
  assert.equal(accounts.length, 2);
  assert.equal(accounts[0].id, "gpt-1");
  assert.equal(accounts[1].id, "gpt-2");
  assert.equal(accounts[0].usagePercent, 0);
  assert.equal(accounts[0].resetAtMs, now + SEVEN_DAYS_MS);
  assert.equal(accounts[1].resetAtMs, now + SEVEN_DAYS_MS);
});

test("getCountdownParts breaks down days, hours, minutes, seconds and expiration", () => {
  const now = 1_700_000_000_000;
  const full = getCountdownParts(now + SEVEN_DAYS_MS, now);
  assert.equal(full.days, 7);
  assert.equal(full.hours, 0);
  assert.equal(full.minutes, 0);
  assert.equal(full.seconds, 0);
  assert.equal(full.isExpired, false);
  assert.equal(full.formatted, "7d 00h 00m 00s");

  const delta = (((2 * 24 + 5) * 60 + 12) * 60 + 30) * 1000;
  const mid = getCountdownParts(now + delta, now);
  assert.equal(mid.days, 2);
  assert.equal(mid.hours, 5);
  assert.equal(mid.minutes, 12);
  assert.equal(mid.seconds, 30);
  assert.equal(mid.isExpired, false);
  assert.equal(mid.formatted, "2d 05h 12m 30s");

  const expired = getCountdownParts(now - 5000, now);
  assert.equal(expired.isExpired, true);
  assert.equal(expired.totalMs, 0);
  assert.equal(expired.formatted, "0d 00h 00m 00s");
});

test("clampPercent clamps and rounds cleanly", () => {
  assert.equal(clampPercent(-5), 0);
  assert.equal(clampPercent(104.6), 100);
  assert.equal(clampPercent(42.4), 42);
  assert.equal(clampPercent(Number.NaN), 0);
});

test("computeResetTimestampFromRemaining calculates exact future epoch", () => {
  const now = 1_700_000_000_000;
  const target = computeResetTimestampFromRemaining(now, 3, 4, 15);
  const parts = getCountdownParts(target, now);
  assert.equal(parts.days, 3);
  assert.equal(parts.hours, 4);
  assert.equal(parts.minutes, 15);
  assert.equal(parts.seconds, 0);
});

test("normalizeStoredAccounts recovers safely from corrupt or partial payloads", () => {
  const now = 1_700_000_000_000;
  const bad = normalizeStoredAccounts("corrupt", now);
  assert.equal(bad.length, 2);
  assert.equal(bad[0].name, "GPT Account 1");

  const partial = normalizeStoredAccounts(
    [{ id: "gpt-1", name: "Main Plus", usagePercent: 140, resetAtMs: now + 3600_000 }],
    now
  );
  assert.equal(partial[0].name, "Main Plus");
  assert.equal(partial[0].usagePercent, 100);
  assert.equal(partial[1].id, "gpt-2");
  assert.equal(partial[1].usagePercent, 0);
});
