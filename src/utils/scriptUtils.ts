import type { PaceOption } from "../data/scriptData";

export interface ScriptBeat {
  id: string;
  index: number;
  text: string;
  wordCount: number;
  charCount: number;
}

export interface TimedBeat extends ScriptBeat {
  startSeconds: number;
  endSeconds: number;
  durationSeconds: number;
}

export interface ScriptStats {
  beatCount: number;
  wordCount: number;
  charCount: number;
  estimatedSeconds: number;
}

const WORDS_PER_MINUTE: Record<PaceOption, number> = {
  measured: 132,
  natural: 152,
  brisk: 174,
};

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function splitScriptIntoBeats(rawScript: string): ScriptBeat[] {
  const normalized = rawScript.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const paragraphs = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  return paragraphs.map((text, idx) => ({
    id: `beat-${idx + 1}`,
    index: idx + 1,
    text,
    wordCount: countWords(text),
    charCount: text.length,
  }));
}

export function joinBeatsToScript(beats: ScriptBeat[]): string {
  return beats
    .map((b) => b.text.trim())
    .filter(Boolean)
    .join("\n\n");
}

export function estimateScriptDuration(text: string, pace: PaceOption = "natural"): number {
  const beats = splitScriptIntoBeats(text);
  if (beats.length === 0) return 0;
  const totalWords = beats.reduce((sum, b) => sum + b.wordCount, 0);
  const wpm = WORDS_PER_MINUTE[pace] ?? WORDS_PER_MINUTE.natural;
  const speechSeconds = (totalWords / wpm) * 60;
  const pauseSeconds = Math.max(0, beats.length - 1) * 0.45;
  return Math.max(1, Math.round((speechSeconds + pauseSeconds) * 10) / 10);
}

export function computeScriptStats(text: string, pace: PaceOption = "natural"): ScriptStats {
  const beats = splitScriptIntoBeats(text);
  const wordCount = beats.reduce((sum, b) => sum + b.wordCount, 0);
  const charCount = text.trim().length;
  const estimatedSeconds = estimateScriptDuration(text, pace);
  return {
    beatCount: beats.length,
    wordCount,
    charCount,
    estimatedSeconds,
  };
}

export function computeBeatTimings(
  beats: ScriptBeat[],
  totalDurationSeconds: number
): TimedBeat[] {
  if (beats.length === 0) return [];
  const safeTotal = Math.max(0.5, totalDurationSeconds);
  // Weight each beat by character length + small baseline so short impactful beats like "EXPLORE. LEARN. INNOVATE." get realistic time
  const weights = beats.map((b) => Math.max(12, b.charCount + b.wordCount * 3));
  const totalWeight = weights.reduce((acc, w) => acc + w, 0);

  let cursor = 0;
  return beats.map((beat, idx) => {
    const isLast = idx === beats.length - 1;
    const rawDuration = isLast
      ? Math.max(0.1, safeTotal - cursor)
      : (weights[idx] / totalWeight) * safeTotal;
    const startSeconds = Math.round(cursor * 100) / 100;
    const endSeconds = isLast
      ? Math.round(safeTotal * 100) / 100
      : Math.round((cursor + rawDuration) * 100) / 100;
    cursor = endSeconds;
    return {
      ...beat,
      startSeconds,
      endSeconds,
      durationSeconds: Math.max(0.1, Math.round((endSeconds - startSeconds) * 100) / 100),
    };
  });
}

export function findActiveBeatIndex(timedBeats: TimedBeat[], currentTime: number): number {
  if (timedBeats.length === 0) return -1;
  if (currentTime <= 0) return 0;
  for (let i = 0; i < timedBeats.length; i++) {
    if (currentTime < timedBeats[i].endSeconds) {
      return i;
    }
  }
  return timedBeats.length - 1;
}

export function formatTimecode(seconds: number): string {
  const clamped = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function formatSrtTimestamp(seconds: number): string {
  const clamped = Math.max(0, Number.isFinite(seconds) ? seconds : 0);
  const totalMs = Math.round(clamped * 1000);
  const hours = Math.floor(totalMs / 3600000);
  const mins = Math.floor((totalMs % 3600000) / 60000);
  const secs = Math.floor((totalMs % 60000) / 1000);
  const ms = totalMs % 1000;
  return `${String(hours).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(
    secs
  ).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function generateSrt(timedBeats: TimedBeat[]): string {
  return timedBeats
    .map((beat, idx) => {
      const start = formatSrtTimestamp(beat.startSeconds);
      const end = formatSrtTimestamp(beat.endSeconds);
      return `${idx + 1}\n${start} --> ${end}\n${beat.text}`;
    })
    .join("\n\n");
}

const TITLE_SMALL_WORDS = new Set([
  "ng",
  "sa",
  "ang",
  "mga",
  "at",
  "o",
  "na",
  "ni",
  "kay",
  "ba",
  "pa",
  "lang",
  "din",
  "rin",
  "of",
  "the",
  "in",
  "on",
  "to",
  "for",
  "and",
  "a",
  "an",
]);

const TITLE_KEEP_UPPER = new Set([
  "PH",
  "BGC",
  "OFW",
  "AI",
  "FB",
  "TV",
  "3D",
  "PC",
  "US",
  "UK",
  "DNA",
  "NASA",
  "SYSTEM",
  "SHAPERS",
]);

function smartTitleCaseIfAllCaps(text: string): string {
  const letters = text.replace(/[^A-Za-zÀ-ÖØ-öø-ÿ]/g, "");
  if (letters.length < 4 || letters !== letters.toUpperCase()) {
    return text;
  }

  return text
    .split(/\s+/)
    .map((token, idx) => {
      const m = token.match(/^([^A-Za-z0-9À-ÖØ-öø-ÿ]*)([A-Za-z0-9À-ÖØ-öø-ÿ'-]+)([^A-Za-z0-9À-ÖØ-öø-ÿ]*)$/);
      if (!m) return token;
      const [, lead, core, trail] = m;
      const upper = core.toUpperCase();
      if (TITLE_KEEP_UPPER.has(upper) || /^\d+[A-Z]+$/.test(upper)) {
        return `${lead}${upper}${trail}`;
      }
      const lower = core.toLowerCase();
      if (idx > 0 && TITLE_SMALL_WORDS.has(lower)) {
        return `${lead}${lower}${trail}`;
      }
      return `${lead}${lower.charAt(0).toUpperCase()}${lower.slice(1)}${trail}`;
    })
    .join(" ");
}

function getFirstNonEmptyLine(script: string): string {
  return (
    script
      .replace(/\r\n/g, "\n")
      .split("\n")
      .map((line) => line.trim())
      .find(Boolean) ?? ""
  );
}

export function hasExplicitScriptTitle(script: string): boolean {
  const first = getFirstNonEmptyLine(script);
  if (!first) return false;
  return (
    /^#{1,6}\s*\S/.test(first) ||
    /^(?:title|pamagat|topic)\s*:\s*\S/i.test(first) ||
    /^\*\*.+\*\*$/.test(first)
  );
}

export function deriveTitleFromScript(script: string): string {
  const rawFirst = getFirstNonEmptyLine(script);
  if (!rawFirst) return "";

  const cleaned = rawFirst
    .replace(/^(?:title|pamagat|topic)\s*:\s*/i, "")
    .replace(/^[#>*\-\s]+/, "")
    .replace(/[*_#]+$/, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!cleaned) return "";
  const formatted = smartTitleCaseIfAllCaps(cleaned);

  if (formatted.length <= 56) return formatted;

  const sliced = formatted.slice(0, 56);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > 24 ? sliced.slice(0, lastSpace) : sliced).trim();
}

export function buildDownloadFilename(
  title: string,
  voiceId: string,
  ext: "mp3" | "wav" | "srt"
): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const voiceSlug = voiceId.toLowerCase().replace(/[^a-z0-9-]+/g, "-");
  return `${slug || "narration"}-${voiceSlug}.${ext}`;
}
