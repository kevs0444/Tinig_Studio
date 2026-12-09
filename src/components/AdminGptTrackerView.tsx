"use client";

import { useEffect, useRef, useState } from "react";
import { Clock, RotateCcw, Shield, SlidersHorizontal } from "lucide-react";
import {
  ADMIN_GPT_STORAGE_KEY,
  SEVEN_DAYS_MS,
  clampPercent,
  computeResetTimestampFromRemaining,
  createDefaultGptAccounts,
  getCountdownParts,
  normalizeStoredAccounts,
  type GptAccountTracker,
} from "@/lib/adminTracker";

interface CustomTimeDraft {
  days: string;
  hours: string;
  minutes: string;
}

const SSR_PLACEHOLDER_ACCOUNTS = createDefaultGptAccounts(0);

function formatResetDateTime(resetAtMs: number): string {
  if (!Number.isFinite(resetAtMs) || resetAtMs <= 0) return "—";
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    }).format(new Date(resetAtMs));
  } catch {
    return new Date(resetAtMs).toLocaleString();
  }
}

export function AdminGptTrackerView() {
  const hasHydratedRef = useRef(false);
  const [accounts, setAccounts] = useState<GptAccountTracker[]>(SSR_PLACEHOLDER_ACCOUNTS);
  const [nowMs, setNowMs] = useState<number>(0);
  const [editingTimeId, setEditingTimeId] = useState<string | null>(null);
  const [timeDraft, setTimeDraft] = useState<CustomTimeDraft>({
    days: "7",
    hours: "0",
    minutes: "0",
  });

  // Load persisted timestamps/percentages on mount and tick every second
  useEffect(() => {
    const initialNow = Date.now();
    setNowMs(initialNow);

    try {
      const raw = window.localStorage.getItem(ADMIN_GPT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        setAccounts(normalizeStoredAccounts(parsed, initialNow));
      } else {
        setAccounts(createDefaultGptAccounts(initialNow));
      }
    } catch {
      setAccounts(createDefaultGptAccounts(initialNow));
    }
    hasHydratedRef.current = true;

    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  // Persist changes locally after hydration
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      window.localStorage.setItem(ADMIN_GPT_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota issues
    }
  }, [accounts]);

  const updateAccount = (
    id: string,
    updater: (prev: GptAccountTracker) => GptAccountTracker
  ) => {
    setAccounts((prev) =>
      prev.map((acct) => (acct.id === id ? updater(acct) : acct))
    );
  };

  const handleResetTimerAndUsage = (id: string) => {
    const now = Date.now();
    setNowMs(now);
    updateAccount(id, (acct) => ({
      ...acct,
      usagePercent: 0,
      resetAtMs: now + SEVEN_DAYS_MS,
      updatedAtMs: now,
    }));
    if (editingTimeId === id) setEditingTimeId(null);
  };

  const handleResetTimerOnly = (id: string) => {
    const now = Date.now();
    setNowMs(now);
    updateAccount(id, (acct) => ({
      ...acct,
      resetAtMs: now + SEVEN_DAYS_MS,
      updatedAtMs: now,
    }));
    if (editingTimeId === id) setEditingTimeId(null);
  };

  const handleOpenCustomTime = (acct: GptAccountTracker) => {
    if (editingTimeId === acct.id) {
      setEditingTimeId(null);
      return;
    }
    const parts = getCountdownParts(acct.resetAtMs, nowMs || Date.now());
    setTimeDraft({
      days: String(parts.days),
      hours: String(parts.hours),
      minutes: String(parts.minutes),
    });
    setEditingTimeId(acct.id);
  };

  const handleApplyCustomTime = (id: string) => {
    const now = Date.now();
    setNowMs(now);
    const nextResetAt = computeResetTimestampFromRemaining(
      now,
      Number(timeDraft.days),
      Number(timeDraft.hours),
      Number(timeDraft.minutes)
    );
    updateAccount(id, (acct) => ({
      ...acct,
      resetAtMs: nextResetAt,
      updatedAtMs: now,
    }));
    setEditingTimeId(null);
  };

  // Summary recommendation between the 2 accounts
  const summaryLabel = (() => {
    if (nowMs === 0) return "Loading timers...";
    const [a, b] = accounts;
    const aParts = getCountdownParts(a.resetAtMs, nowMs);
    const bParts = getCountdownParts(b.resetAtMs, nowMs);
    if (aParts.isExpired && bParts.isExpired) return "Both 7d windows ready to reset";
    if (aParts.isExpired) return `${a.name || "Account 1"} window ready to reset`;
    if (bParts.isExpired) return `${b.name || "Account 2"} window ready to reset`;
    if (a.usagePercent === b.usagePercent) return "Both accounts at equal usage";
    return a.usagePercent < b.usagePercent
      ? `${a.name || "Account 1"} has ${100 - a.usagePercent}% left`
      : `${b.name || "Account 2"} has ${100 - b.usagePercent}% left`;
  })();

  return (
    <section aria-label="Admin GPT Account Tracker" className="space-y-6">
      {/* Header Card */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E5E3DC] bg-[#FFFFFF] px-6 py-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-[#D94826] dark:text-[#E85D3B]" aria-hidden="true" />
            <h1 className="font-display text-xl font-bold tracking-tight text-[#171715] dark:text-[#F5F4EF]">
              Admin · GPT Account Tracker
            </h1>
          </div>
          <p className="mt-1 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
            100% manual 24/7 7-day countdowns &amp; usage tracker for your 2 GPT accounts (stored locally by exact reset timestamp — no API calls).
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-1.5 font-mono text-xs font-medium text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]">
          <Clock className="h-3.5 w-3.5 text-[#D94826] dark:text-[#E85D3B]" aria-hidden="true" />
          <span>{summaryLabel}</span>
        </div>
      </div>

      {/* Two Account Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {accounts.map((acct, index) => {
          const effectiveNow = nowMs || 0;
          const parts =
            effectiveNow > 0
              ? getCountdownParts(acct.resetAtMs, effectiveNow)
              : {
                  totalMs: SEVEN_DAYS_MS,
                  days: 7,
                  hours: 0,
                  minutes: 0,
                  seconds: 0,
                  isExpired: false,
                  formatted: "7d 00h 00m 00s",
                };
          const remainingPercent = Math.max(0, 100 - acct.usagePercent);
          const timeElapsedPct =
            effectiveNow > 0
              ? Math.max(
                  0,
                  Math.min(100, Math.round(((SEVEN_DAYS_MS - parts.totalMs) / SEVEN_DAYS_MS) * 100))
                )
              : 0;

          const barColor =
            acct.usagePercent >= 85
              ? "bg-[#D94826] dark:bg-[#E85D3B]"
              : acct.usagePercent >= 60
                ? "bg-[#D97706] dark:bg-[#F59E0B]"
                : "bg-[#16A34A] dark:bg-[#22C55E]";

          const isEditingCustomTime = editingTimeId === acct.id;

          return (
            <article
              key={acct.id}
              data-testid={`gpt-tracker-${acct.id}`}
              className="flex flex-col gap-5 rounded-xl border border-[#E5E3DC] bg-[#FFFFFF] p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18] sm:p-6"
            >
              {/* Customizable Account Name + Status Pill */}
              <div className="flex items-start justify-between gap-3 border-b border-[#ECEAE4] pb-4 dark:border-[#2E2E2A]">
                <div className="min-w-0 flex-1">
                  <label
                    htmlFor={`gpt-name-${acct.id}`}
                    className="mb-1 block font-mono text-[11px] font-medium uppercase tracking-wide text-[#8A8882] dark:text-[#78756E]"
                  >
                    Account {index + 1} Name (editable)
                  </label>
                  <input
                    id={`gpt-name-${acct.id}`}
                    type="text"
                    value={acct.name}
                    maxLength={48}
                    onChange={(e) =>
                      updateAccount(acct.id, (prev) => ({
                        ...prev,
                        name: e.target.value,
                        updatedAtMs: Date.now(),
                      }))
                    }
                    placeholder={`GPT Account ${index + 1}`}
                    className="w-full rounded-md border border-transparent bg-transparent px-1.5 py-0.5 font-display text-lg font-bold text-[#171715] transition-colors hover:border-[#E5E3DC] focus:border-[#D94826] focus:bg-[#FAF9F6] focus:outline-none dark:text-[#F5F4EF] dark:hover:border-[#2E2E2A] dark:focus:border-[#E85D3B] dark:focus:bg-[#222220]"
                  />
                </div>

                <span
                  className={`shrink-0 rounded-full px-2.5 py-1 font-mono text-[11px] font-semibold ${
                    parts.isExpired
                      ? "bg-[#DCFCE7] text-[#166534] dark:bg-[#143321] dark:text-[#86EFAC]"
                      : "bg-[#FDF3F0] text-[#D94826] dark:bg-[#2C1814] dark:text-[#FDBA74]"
                  }`}
                >
                  {parts.isExpired ? "Reset Ready" : "7d Running 24/7"}
                </span>
              </div>

              {/* 24/7 7-Day Countdown Block */}
              <div className="rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] p-4 dark:border-[#2E2E2A] dark:bg-[#141413]">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                    7-Day Reset Timer
                  </span>
                  <span className="font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                    {effectiveNow > 0
                      ? parts.isExpired
                        ? "Window finished — ready to reset"
                        : `Resets ${formatResetDateTime(acct.resetAtMs)}`
                      : "Syncing clock..."}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center">
                  {(
                    [
                      { label: "Days", value: String(parts.days) },
                      { label: "Hours", value: String(parts.hours).padStart(2, "0") },
                      { label: "Mins", value: String(parts.minutes).padStart(2, "0") },
                      { label: "Secs", value: String(parts.seconds).padStart(2, "0") },
                    ] as const
                  ).map((unit) => (
                    <div
                      key={unit.label}
                      className="rounded-lg border border-[#E5E3DC] bg-white py-2.5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
                    >
                      <div className="font-mono text-xl font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF] sm:text-2xl">
                        {unit.value}
                      </div>
                      <div className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-[#8A8882] dark:text-[#78756E]">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Subtle 7-day elapsed progress bar */}
                <div className="mt-3">
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E5E3DC] dark:bg-[#2E2E2A]">
                    <div
                      className="h-full rounded-full bg-[#171715] transition-all duration-300 dark:bg-[#A3A199]"
                      style={{ width: `${timeElapsedPct}%` }}
                    />
                  </div>
                </div>

                {/* Timer Controls */}
                <div className="mt-3.5 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleResetTimerAndUsage(acct.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#D94826] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#BE3B1C] whitespace-nowrap"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset 7d + 0%</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleResetTimerOnly(acct.id)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-medium text-[#171715] transition-colors hover:border-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#F5F4EF] whitespace-nowrap"
                  >
                    <span>Reset 7d Timer</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenCustomTime(acct)}
                    aria-expanded={isEditingCustomTime}
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-medium text-[#5F5E5A] transition-colors hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:text-[#F5F4EF] whitespace-nowrap"
                  >
                    <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{isEditingCustomTime ? "Cancel" : "Set Time"}</span>
                  </button>
                </div>

                {/* Inline Custom Remaining Time Editor */}
                {isEditingCustomTime && (
                  <div className="mt-3 flex flex-wrap items-end gap-2 rounded-lg border border-[#E5E3DC] bg-white p-3 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
                    <div>
                      <label
                        htmlFor={`custom-days-${acct.id}`}
                        className="mb-1 block font-mono text-[10px] uppercase text-[#5F5E5A] dark:text-[#A3A199]"
                      >
                        Days
                      </label>
                      <input
                        id={`custom-days-${acct.id}`}
                        type="number"
                        min={0}
                        max={30}
                        value={timeDraft.days}
                        onChange={(e) =>
                          setTimeDraft((d) => ({ ...d, days: e.target.value }))
                        }
                        className="w-16 rounded-md border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`custom-hours-${acct.id}`}
                        className="mb-1 block font-mono text-[10px] uppercase text-[#5F5E5A] dark:text-[#A3A199]"
                      >
                        Hours
                      </label>
                      <input
                        id={`custom-hours-${acct.id}`}
                        type="number"
                        min={0}
                        max={23}
                        value={timeDraft.hours}
                        onChange={(e) =>
                          setTimeDraft((d) => ({ ...d, hours: e.target.value }))
                        }
                        className="w-16 rounded-md border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`custom-mins-${acct.id}`}
                        className="mb-1 block font-mono text-[10px] uppercase text-[#5F5E5A] dark:text-[#A3A199]"
                      >
                        Mins
                      </label>
                      <input
                        id={`custom-mins-${acct.id}`}
                        type="number"
                        min={0}
                        max={59}
                        value={timeDraft.minutes}
                        onChange={(e) =>
                          setTimeDraft((d) => ({ ...d, minutes: e.target.value }))
                        }
                        className="w-16 rounded-md border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1 font-mono text-xs text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleApplyCustomTime(acct.id)}
                      className="inline-flex h-8 items-center rounded-md bg-[#171715] px-3 text-xs font-semibold text-white hover:bg-[#2C2C28] dark:bg-[#E85D3B] dark:hover:bg-[#D94826]"
                    >
                      Apply
                    </button>
                  </div>
                )}
              </div>

              {/* Manual Customizable Usage Percentage */}
              <div>
                <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                  <label
                    htmlFor={`gpt-percent-input-${acct.id}`}
                    className="text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
                  >
                    Manual Usage Percentage
                  </label>
                  <div className="flex items-center gap-2 font-mono text-xs tabular-nums">
                    <span className="font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {acct.usagePercent}% used
                    </span>
                    <span aria-hidden="true" className="text-[#B5B2A8] dark:text-[#5F5E5A]">
                      ·
                    </span>
                    <span className="text-[#5F5E5A] dark:text-[#A3A199]">
                      {remainingPercent}% left
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3 h-2.5 w-full overflow-hidden rounded-full bg-[#ECEAE4] dark:bg-[#222220]">
                  <div
                    className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                    style={{ width: `${acct.usagePercent}%` }}
                  />
                </div>

                {/* Slider + Direct Editable Number Input */}
                <div className="flex items-center gap-3">
                  <input
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    aria-label={`${acct.name} usage slider`}
                    value={acct.usagePercent}
                    onChange={(e) =>
                      updateAccount(acct.id, (prev) => ({
                        ...prev,
                        usagePercent: clampPercent(Number(e.target.value)),
                        updatedAtMs: Date.now(),
                      }))
                    }
                    className="h-2 flex-1 cursor-pointer accent-[#D94826]"
                  />

                  <div className="flex items-center gap-1 shrink-0">
                    <input
                      id={`gpt-percent-input-${acct.id}`}
                      type="number"
                      min={0}
                      max={100}
                      value={acct.usagePercent}
                      onChange={(e) =>
                        updateAccount(acct.id, (prev) => ({
                          ...prev,
                          usagePercent: clampPercent(Number(e.target.value)),
                          updatedAtMs: Date.now(),
                        }))
                      }
                      className="w-16 rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-2 py-1.5 text-right font-mono text-xs font-semibold tabular-nums text-[#171715] focus:border-[#D94826] focus:bg-white focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:focus:border-[#E85D3B]"
                    />
                    <span className="font-mono text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                      %
                    </span>
                  </div>
                </div>

                {/* Quick Manual Step Buttons */}
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {[
                    { label: "0%", next: () => 0 },
                    { label: "-10%", next: (v: number) => clampPercent(v - 10) },
                    { label: "-5%", next: (v: number) => clampPercent(v - 5) },
                    { label: "+5%", next: (v: number) => clampPercent(v + 5) },
                    { label: "+10%", next: (v: number) => clampPercent(v + 10) },
                    { label: "100%", next: () => 100 },
                  ].map((btn) => (
                    <button
                      key={btn.label}
                      type="button"
                      onClick={() =>
                        updateAccount(acct.id, (prev) => ({
                          ...prev,
                          usagePercent: btn.next(prev.usagePercent),
                          updatedAtMs: Date.now(),
                        }))
                      }
                      className="rounded-md border border-[#E5E3DC] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[11px] font-medium text-[#171715] transition-colors hover:border-[#171715] hover:bg-white dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#F5F4EF] dark:hover:bg-[#2A2925]"
                    >
                      {btn.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Optional Personal Notes */}
              <div>
                <label
                  htmlFor={`gpt-notes-${acct.id}`}
                  className="mb-1 block text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]"
                >
                  Notes (optional)
                </label>
                <input
                  id={`gpt-notes-${acct.id}`}
                  type="text"
                  value={acct.notes}
                  maxLength={120}
                  onChange={(e) =>
                    updateAccount(acct.id, (prev) => ({
                      ...prev,
                      notes: e.target.value,
                      updatedAtMs: Date.now(),
                    }))
                  }
                  placeholder="e.g. Main Plus · Scripts & Research"
                  className="w-full rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:bg-white focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:placeholder:text-[#78756E] dark:focus:border-[#E85D3B] dark:focus:bg-[#1A1A18]"
                />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
