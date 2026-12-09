export const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
export const ADMIN_GPT_STORAGE_KEY = "tinig_studio_admin_gpt_v1";

export interface GptAccountTracker {
  id: string;
  name: string;
  usagePercent: number;
  resetAtMs: number;
  updatedAtMs: number;
  notes: string;
}

export interface CountdownParts {
  totalMs: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
  formatted: string;
}

export function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function createDefaultGptAccounts(nowMs: number = Date.now()): GptAccountTracker[] {
  return [
    {
      id: "gpt-1",
      name: "GPT Account 1",
      usagePercent: 0,
      resetAtMs: nowMs + SEVEN_DAYS_MS,
      updatedAtMs: nowMs,
      notes: "",
    },
    {
      id: "gpt-2",
      name: "GPT Account 2",
      usagePercent: 0,
      resetAtMs: nowMs + SEVEN_DAYS_MS,
      updatedAtMs: nowMs,
      notes: "",
    },
  ];
}

export function computeResetTimestampFromRemaining(
  nowMs: number,
  days: number,
  hours: number,
  minutes: number
): number {
  const safeDays = Number.isFinite(days) ? Math.max(0, Math.min(30, Math.floor(days))) : 0;
  const safeHours = Number.isFinite(hours) ? Math.max(0, Math.min(23, Math.floor(hours))) : 0;
  const safeMinutes = Number.isFinite(minutes)
    ? Math.max(0, Math.min(59, Math.floor(minutes)))
    : 0;
  const deltaMs = ((safeDays * 24 + safeHours) * 60 + safeMinutes) * 60 * 1000;
  return nowMs + deltaMs;
}

export function getCountdownParts(
  resetAtMs: number,
  nowMs: number = Date.now()
): CountdownParts {
  const totalMs = Math.max(0, resetAtMs - nowMs);
  const isExpired = resetAtMs <= nowMs;
  const totalSeconds = Math.floor(totalMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => String(n).padStart(2, "0");
  const formatted = `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(seconds)}s`;

  return {
    totalMs,
    days,
    hours,
    minutes,
    seconds,
    isExpired,
    formatted,
  };
}

export function normalizeStoredAccounts(
  raw: unknown,
  nowMs: number = Date.now()
): GptAccountTracker[] {
  const defaults = createDefaultGptAccounts(nowMs);
  if (!Array.isArray(raw)) return defaults;

  return defaults.map((fallback, idx) => {
    const candidate = raw.find(
      (item): item is Partial<GptAccountTracker> =>
        Boolean(item) && typeof item === "object" && (item as { id?: unknown }).id === fallback.id
    ) ?? (raw[idx] && typeof raw[idx] === "object" ? (raw[idx] as Partial<GptAccountTracker>) : undefined);

    if (!candidate) return fallback;

    const name =
      typeof candidate.name === "string" && candidate.name.trim()
        ? candidate.name.slice(0, 48)
        : fallback.name;
    const usagePercent =
      typeof candidate.usagePercent === "number"
        ? clampPercent(candidate.usagePercent)
        : fallback.usagePercent;
    const resetAtMs =
      typeof candidate.resetAtMs === "number" && Number.isFinite(candidate.resetAtMs)
        ? candidate.resetAtMs
        : fallback.resetAtMs;
    const updatedAtMs =
      typeof candidate.updatedAtMs === "number" && Number.isFinite(candidate.updatedAtMs)
        ? candidate.updatedAtMs
        : nowMs;
    const notes = typeof candidate.notes === "string" ? candidate.notes.slice(0, 120) : "";

    return {
      id: fallback.id,
      name,
      usagePercent,
      resetAtMs,
      updatedAtMs,
      notes,
    };
  });
}
