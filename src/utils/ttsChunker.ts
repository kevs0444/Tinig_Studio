export type ChunkBreakType = "paragraph" | "sentence" | "none";

export interface ScriptChunk {
  text: string;
  breakAfter: ChunkBreakType;
}

export const DEFAULT_TTS_CHUNK_MAX_CHARS = 650;
export const MIN_SPLIT_CHUNK_CHARS = 60;

export function getPauseMsForBreak(breakAfter: ChunkBreakType): number {
  if (breakAfter === "paragraph") return 220;
  if (breakAfter === "sentence") return 110;
  return 0;
}

function splitLongTextByWords(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length <= 1) return [text.trim()].filter(Boolean);

  const parts: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (current && candidate.length > maxChars) {
      parts.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }
  if (current) parts.push(current);
  return parts;
}

function splitParagraphIntoSentences(paragraph: string, maxChars: number): string[] {
  const trimmed = paragraph.replace(/\s+/g, " ").trim();
  if (!trimmed) return [];
  if (trimmed.length <= maxChars) return [trimmed];

  // Split on sentence-ending punctuation followed by whitespace
  const rawSentences = trimmed
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);

  if (rawSentences.length <= 1) {
    // Fallback: split on clause boundaries (comma / semicolon / em-dash)
    const clauses = trimmed
      .split(/(?<=[,;:\u2014\u2013])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);
    if (clauses.length <= 1) {
      return splitLongTextByWords(trimmed, maxChars);
    }
    return clauses.flatMap((c) =>
      c.length > maxChars ? splitLongTextByWords(c, maxChars) : [c]
    );
  }

  return rawSentences.flatMap((s) =>
    s.length > maxChars ? splitLongTextByWords(s, maxChars) : [s]
  );
}

/**
 * Groups paragraphs and sentences into balanced chunks that stay within `maxChars`
 * so each serverless TTS request finishes quickly well under Vercel's 60s timeout
 * while keeping natural storytelling cadence.
 */
export function chunkScriptForSynthesis(
  rawText: string,
  maxChars = DEFAULT_TTS_CHUNK_MAX_CHARS
): ScriptChunk[] {
  const normalized = rawText.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const safeMax = Math.max(80, maxChars);
  if (normalized.length <= safeMax) {
    return [{ text: normalized, breakAfter: "none" }];
  }

  const paragraphs = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const pieces: Array<{ text: string; breakAfter: ChunkBreakType }> = [];
  for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
    const isLastPara = pIdx === paragraphs.length - 1;
    const sentences = splitParagraphIntoSentences(paragraphs[pIdx], safeMax);
    for (let sIdx = 0; sIdx < sentences.length; sIdx += 1) {
      const isLastSentence = sIdx === sentences.length - 1;
      pieces.push({
        text: sentences[sIdx],
        breakAfter: isLastSentence ? (isLastPara ? "none" : "paragraph") : "sentence",
      });
    }
  }

  const chunks: ScriptChunk[] = [];
  let bufferText = "";
  let bufferBreak: ChunkBreakType = "none";

  for (const piece of pieces) {
    const sep = bufferBreak === "paragraph" ? "\n\n" : " ";
    const candidate = bufferText ? `${bufferText}${sep}${piece.text}` : piece.text;

    if (bufferText && candidate.length > safeMax) {
      chunks.push({ text: bufferText, breakAfter: bufferBreak });
      bufferText = piece.text;
      bufferBreak = piece.breakAfter;
    } else {
      bufferText = candidate;
      bufferBreak = piece.breakAfter;
    }
  }

  if (bufferText) {
    chunks.push({ text: bufferText, breakAfter: "none" });
  }

  return chunks;
}

/**
 * Splits a timed-out chunk roughly in half at the cleanest boundary
 * (paragraph -> sentence -> clause -> word) for automatic self-healing retry.
 */
export function splitChunkInHalf(text: string): [string, string] | null {
  const trimmed = text.replace(/\r\n/g, "\n").trim();
  if (trimmed.length < MIN_SPLIT_CHUNK_CHARS) return null;

  const midpoint = trimmed.length / 2;

  const pickBestSplit = (candidates: number[]): number | null => {
    const valid = candidates.filter((idx) => idx >= 12 && idx <= trimmed.length - 12);
    if (valid.length === 0) return null;
    valid.sort((a, b) => Math.abs(a - midpoint) - Math.abs(b - midpoint));
    return valid[0];
  };

  // 1. Paragraph breaks
  const paraIndices: number[] = [];
  for (const match of trimmed.matchAll(/\n\s*\n+/g)) {
    if (typeof match.index === "number") {
      paraIndices.push(match.index + match[0].length);
    }
  }
  const paraSplit = pickBestSplit(paraIndices);
  if (paraSplit !== null) {
    const left = trimmed.slice(0, paraSplit).trim();
    const right = trimmed.slice(paraSplit).trim();
    if (left && right) return [left, right];
  }

  // 2. Sentence boundaries
  const sentenceIndices: number[] = [];
  for (const match of trimmed.matchAll(/[.!?…]\s+/g)) {
    if (typeof match.index === "number") {
      sentenceIndices.push(match.index + match[0].length);
    }
  }
  const sentenceSplit = pickBestSplit(sentenceIndices);
  if (sentenceSplit !== null) {
    const left = trimmed.slice(0, sentenceSplit).trim();
    const right = trimmed.slice(sentenceSplit).trim();
    if (left && right) return [left, right];
  }

  // 3. Clause boundaries
  const clauseIndices: number[] = [];
  for (const match of trimmed.matchAll(/[,;:\u2014\u2013]\s+/g)) {
    if (typeof match.index === "number") {
      clauseIndices.push(match.index + match[0].length);
    }
  }
  const clauseSplit = pickBestSplit(clauseIndices);
  if (clauseSplit !== null) {
    const left = trimmed.slice(0, clauseSplit).trim();
    const right = trimmed.slice(clauseSplit).trim();
    if (left && right) return [left, right];
  }

  // 4. Nearest whitespace
  const spaceIndices: number[] = [];
  for (const match of trimmed.matchAll(/\s+/g)) {
    if (typeof match.index === "number") {
      spaceIndices.push(match.index);
    }
  }
  const spaceSplit = pickBestSplit(spaceIndices);
  if (spaceSplit !== null) {
    const left = trimmed.slice(0, spaceSplit).trim();
    const right = trimmed.slice(spaceSplit).trim();
    if (left && right) return [left, right];
  }

  return null;
}

/**
 * Trims dead encoder priming/trailing silence around a decoded audio chunk
 * while keeping short padding so boundaries never sound clipped.
 */
export function trimPcmSilence(
  pcm: Float32Array,
  sampleRate: number,
  threshold = 0.008,
  keepPadMs = 25
): Float32Array {
  if (pcm.length === 0) return pcm;
  const padSamples = Math.max(0, Math.round((keepPadMs / 1000) * sampleRate));

  let start = 0;
  while (start < pcm.length && Math.abs(pcm[start]) < threshold) {
    start += 1;
  }
  if (start >= pcm.length) {
    return new Float32Array(0);
  }

  let end = pcm.length - 1;
  while (end > start && Math.abs(pcm[end]) < threshold) {
    end -= 1;
  }

  const paddedStart = Math.max(0, start - padSamples);
  const paddedEnd = Math.min(pcm.length, end + 1 + padSamples);
  return pcm.slice(paddedStart, paddedEnd);
}

/**
 * Resamples a mono Float32Array using linear interpolation when consecutive chunks
 * come from different providers/models with different sample rates.
 */
export function resampleMonoLinear(
  pcm: Float32Array,
  fromRate: number,
  toRate: number
): Float32Array {
  if (pcm.length === 0 || fromRate === toRate || fromRate <= 0 || toRate <= 0) {
    return pcm;
  }
  const ratio = fromRate / toRate;
  const outLength = Math.max(1, Math.round(pcm.length / ratio));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i += 1) {
    const srcPos = i * ratio;
    const i0 = Math.floor(srcPos);
    const i1 = Math.min(pcm.length - 1, i0 + 1);
    const frac = srcPos - i0;
    out[i] = pcm[i0] * (1 - frac) + pcm[i1] * frac;
  }
  return out;
}

/**
 * Concatenates mono Float32Array speech chunks with tiny edge fades (anti-click)
 * and exact pause durations between segments.
 */
export function concatenateFloat32Chunks(
  chunks: Array<{ pcm: Float32Array; pauseAfterMs: number }>,
  sampleRate: number
): Float32Array {
  const valid = chunks.filter((c) => c.pcm.length > 0);
  if (valid.length === 0) return new Float32Array(0);

  const fadeSamples = Math.max(1, Math.round(0.004 * sampleRate)); // 4ms edge fade
  let totalLength = 0;
  for (let i = 0; i < valid.length; i += 1) {
    totalLength += valid[i].pcm.length;
    if (i < valid.length - 1 && valid[i].pauseAfterMs > 0) {
      totalLength += Math.round((valid[i].pauseAfterMs / 1000) * sampleRate);
    }
  }

  const out = new Float32Array(totalLength);
  let cursor = 0;

  for (let i = 0; i < valid.length; i += 1) {
    const src = valid[i].pcm;
    const n = src.length;
    const edge = Math.min(fadeSamples, Math.floor(n / 4));
    for (let j = 0; j < n; j += 1) {
      let gain = 1;
      if (edge > 0) {
        if (j < edge) gain = j / edge;
        else if (j >= n - edge) gain = (n - 1 - j) / edge;
      }
      out[cursor + j] = src[j] * gain;
    }
    cursor += n;
    if (i < valid.length - 1 && valid[i].pauseAfterMs > 0) {
      cursor += Math.round((valid[i].pauseAfterMs / 1000) * sampleRate);
    }
  }

  return out;
}
