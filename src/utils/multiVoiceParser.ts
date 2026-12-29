import type { DramaScriptSegment, MultiVoiceRole } from "../types";
import { DEFAULT_TTS_CHUNK_MAX_CHARS, chunkScriptForSynthesis } from "./ttsChunker";

const FEMALE_ROLE_KEYWORDS =
  /\b(ate|nanay|mama|ina|lola|tita|babae|dalaga|asawa|misis|ninang|inday|sister|mom|mother|woman|girl|wife|grandma|daughter|anak na babae|niya na babae)\b/i;

const MALE_ROLE_KEYWORDS =
  /\b(kuya|tatay|papa|ama|lolo|tito|lalaki|binata|mister|ninong|brother|dad|father|man|boy|husband|grandpa|son|anak na lalaki)\b/i;

const SELF_FEMALE_QUOTE_RE =
  /\b(maging ate mo|ate mo|nanay mo|mama mo|ina mo|lola mo|tita mo|maging ina mo|maging nanay mo)\b/i;

const SELF_MALE_QUOTE_RE =
  /\b(maging kuya mo|kuya mo|tatay mo|papa mo|ama mo|lolo mo|tito mo)\b/i;

const ADDRESS_FEMALE_START_RE =
  /^\s*(ate|nanay|mama|ma|lola|tita|inday|mahal)\s*[,!.]/i;

const ADDRESS_MALE_START_RE =
  /^\s*(kuya|tatay|papa|pa|lolo|tito|pare|bro|boss)\s*[,!.]/i;

const EXPLICIT_TAG_RE =
  /^\s*(?:\[\s*([A-Za-zÀ-ÿ0-9\s-]{2,24})\s*\]|([A-Za-zÀ-ÿ0-9\s-]{2,24})\s*:)\s*(.+)$/;

const NOTE_OR_LETTER_CUE_RE = /\b(sulat|liham|mensahe|text|nakasulat|laman ng|note)\b/i;

const REPLY_CUE_RE = /\b(sumagot|sagot|tugon|tumugon|nagsalita|bumulong)\b/i;

const QUOTE_SPLIT_RE = /(?:"([^"]+)"|\u201c([^\u201d]+)\u201d)/g;

const NARRATION_EXPLICIT_LABELS = new Set([
  "narrator",
  "tagapagsalaysay",
  "juan",
  "host",
  "storyteller",
  "voiceover",
  "vo",
]);

function inferRoleFromLabel(label: string): MultiVoiceRole | null {
  const clean = label.trim().toLowerCase();
  if (NARRATION_EXPLICIT_LABELS.has(clean)) return "narrator";
  if (FEMALE_ROLE_KEYWORDS.test(clean)) return "female";
  if (MALE_ROLE_KEYWORDS.test(clean)) return "male";
  return null;
}

function buildQuoteActingCue(leadContext: string, quoteText: string, role: MultiVoiceRole): string {
  const combined = `${leadContext} ${quoteText}`.toLowerCase();
  const cues: string[] = [];

  if (NOTE_OR_LETTER_CUE_RE.test(leadContext)) {
    cues.push("read softly and sincerely like a heartfelt handwritten letter, slow gentle cadence with quiet emotion");
  } else if (/\b(tahimik|mahina|malumanay|bumulong|dahan-dahan)\b/.test(leadContext)) {
    cues.push("speak quietly, softly, and calmly with restrained emotion and natural gentle breath");
  } else if (/\b(sigaw|sumigaw|galit|nagalit|inis|naiinis|busy|huwag ka nang)\b/.test(combined)) {
    cues.push("speak with slight impatience, clipped conversational energy, and realistic frustration");
  } else if (/\b(umiyak|napaiyak|luha|hikbi|malungkot)\b/.test(combined)) {
    cues.push("speak with fragile, tender, tearful sincerity");
  } else if (/\b(masaya|ngumiti|tumawa|tuwa)\b/.test(leadContext)) {
    cues.push("speak warmly with a light gentle smile in the voice");
  }

  if (cues.length > 0) return cues.join("; ");
  return role === "female"
    ? "warm, natural, emotionally grounded Filipina character dialogue"
    : "natural, grounded Filipino male character dialogue";
}

function inferDialogueRole(params: {
  quoteText: string;
  leadContext: string;
  storyContext: string;
  lastQuoteRole: MultiVoiceRole | null;
  noteOwnerRole: MultiVoiceRole | null;
}): MultiVoiceRole {
  const { quoteText, leadContext, storyContext, lastQuoteRole, noteOwnerRole } = params;

  // 1. Strongest signal: speaker explicitly identifies themselves inside the quote
  if (SELF_FEMALE_QUOTE_RE.test(quoteText)) return "female";
  if (SELF_MALE_QUOTE_RE.test(quoteText)) return "male";

  // 2. Addressing someone directly at start ("Ate, ..." -> speaker is likely the other role)
  if (ADDRESS_FEMALE_START_RE.test(quoteText)) {
    return MALE_ROLE_KEYWORDS.test(storyContext) || !FEMALE_ROLE_KEYWORDS.test(storyContext)
      ? "male"
      : "female";
  }
  if (ADDRESS_MALE_START_RE.test(quoteText)) {
    return FEMALE_ROLE_KEYWORDS.test(storyContext) || !MALE_ROLE_KEYWORDS.test(storyContext)
      ? "female"
      : "male";
  }

  // 3. Explicit letter/note quote right after a known owner (e.g. Ate's note)
  if (NOTE_OR_LETTER_CUE_RE.test(leadContext) && noteOwnerRole && noteOwnerRole !== "narrator") {
    return noteOwnerRole;
  }

  // 4. Reply cue ("Tahimik lang itong sumagot") flips from the previous dialogue speaker
  if (REPLY_CUE_RE.test(leadContext) && lastQuoteRole && lastQuoteRole !== "narrator") {
    return lastQuoteRole === "male" ? "female" : "male";
  }

  // 5. Explicit speaker keyword right in the immediate lead-in sentence
  const leadFemale = FEMALE_ROLE_KEYWORDS.test(leadContext);
  const leadMale = MALE_ROLE_KEYWORDS.test(leadContext);
  if (leadFemale && !leadMale) return "female";
  if (leadMale && !leadFemale) return "male";

  // 6. Alternate speakers in back-and-forth dialogue
  if (lastQuoteRole === "male") return "female";
  if (lastQuoteRole === "female") return "male";

  // 7. Fallback based on story cast
  if (FEMALE_ROLE_KEYWORDS.test(storyContext) && !MALE_ROLE_KEYWORDS.test(storyContext)) {
    return "female";
  }
  return "male";
}

function getPauseAfterSegment(
  current: { role: MultiVoiceRole; isQuote: boolean },
  next: { role: MultiVoiceRole; isQuote: boolean } | undefined
): number {
  if (!next) return 0;
  if (current.isQuote && next.isQuote) return 380;
  if (current.role !== next.role) {
    return next.isQuote ? 280 : 340;
  }
  return 220;
}

/**
 * Counts quoted lines or explicit speaker tags so the UI can suggest Multi-Voice Drama Mode.
 */
export function hasDialogueForMultiVoice(rawScript: string): boolean {
  const normalized = rawScript.replace(/\r\n/g, "\n").trim();
  if (!normalized) return false;
  if (/"[^"\n]{4,}"|\u201c[^\u201d\n]{4,}\u201d/.test(normalized)) return true;
  const lines = normalized.split("\n");
  return lines.some((line) => {
    const match = line.match(EXPLICIT_TAG_RE);
    return Boolean(match && inferRoleFromLabel(match[1] || match[2] || ""));
  });
}

/**
 * Parses a Tagalog/Taglish script into ordered narrator & character dialogue segments,
 * inferring male/female speaker roles from Filipino context cues or explicit speaker tags.
 */
export function parseMultiVoiceScript(
  rawScript: string,
  roleOverrides?: Record<number, MultiVoiceRole>
): DramaScriptSegment[] {
  const normalized = rawScript.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const paragraphs = normalized
    .split(/\n\s*\n+/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const rawPieces: Array<{
    role: MultiVoiceRole;
    text: string;
    cue?: string;
    isQuote: boolean;
  }> = [];

  let lastQuoteRole: MultiVoiceRole | null = null;
  let noteOwnerRole: MultiVoiceRole | null = null;
  let recentNarration = "";

  for (const para of paragraphs) {
    // 1. Check explicit tag format: "Ate: ..." or "[Ate] ..."
    const tagMatch = para.match(EXPLICIT_TAG_RE);
    const taggedRole = tagMatch ? inferRoleFromLabel(tagMatch[1] || tagMatch[2] || "") : null;
    if (tagMatch && taggedRole) {
      const spokenText = tagMatch[3].trim().replace(/^["\u201c]|["\u201d]$/g, "").trim();
      if (spokenText) {
        const isQuote = taggedRole !== "narrator";
        rawPieces.push({
          role: taggedRole,
          text: spokenText,
          cue: isQuote ? buildQuoteActingCue(recentNarration, spokenText, taggedRole) : undefined,
          isQuote,
        });
        if (isQuote) lastQuoteRole = taggedRole;
        else recentNarration = `${recentNarration} ${spokenText}`.slice(-280);
      }
      continue;
    }

    // 2. Otherwise split inline quoted dialogue ("..." / “...”) from narration
    QUOTE_SPLIT_RE.lastIndex = 0;
    let cursor = 0;
    let foundQuote = false;
    let match: RegExpExecArray | null;

    while ((match = QUOTE_SPLIT_RE.exec(para)) !== null) {
      foundQuote = true;
      const before = para.slice(cursor, match.index).trim();
      if (before) {
        rawPieces.push({ role: "narrator", text: before, isQuote: false });
        if (NOTE_OR_LETTER_CUE_RE.test(before)) {
          if (FEMALE_ROLE_KEYWORDS.test(before) && !MALE_ROLE_KEYWORDS.test(before)) {
            noteOwnerRole = "female";
          } else if (MALE_ROLE_KEYWORDS.test(before) && !FEMALE_ROLE_KEYWORDS.test(before)) {
            noteOwnerRole = "male";
          } else if (FEMALE_ROLE_KEYWORDS.test(recentNarration) && !MALE_ROLE_KEYWORDS.test(recentNarration)) {
            noteOwnerRole = "female";
          }
        } else if (FEMALE_ROLE_KEYWORDS.test(before) && !MALE_ROLE_KEYWORDS.test(before)) {
          noteOwnerRole = "female";
        } else if (MALE_ROLE_KEYWORDS.test(before) && !FEMALE_ROLE_KEYWORDS.test(before)) {
          noteOwnerRole = "male";
        }
        recentNarration = `${recentNarration} ${before}`.slice(-320);
      }

      const quoteText = (match[1] ?? match[2] ?? "").trim();
      if (quoteText) {
        const leadContext = (before || recentNarration).slice(-160);
        const role = inferDialogueRole({
          quoteText,
          leadContext,
          storyContext: normalized.slice(0, 600),
          lastQuoteRole,
          noteOwnerRole,
        });
        rawPieces.push({
          role,
          text: quoteText,
          cue: buildQuoteActingCue(leadContext, quoteText, role),
          isQuote: true,
        });
        lastQuoteRole = role;
      }

      cursor = match.index + match[0].length;
    }

    const tail = para.slice(cursor).trim();
    if (tail) {
      rawPieces.push({ role: "narrator", text: tail, isQuote: false });
      if (FEMALE_ROLE_KEYWORDS.test(tail) && !MALE_ROLE_KEYWORDS.test(tail)) {
        noteOwnerRole = "female";
      } else if (MALE_ROLE_KEYWORDS.test(tail) && !FEMALE_ROLE_KEYWORDS.test(tail)) {
        noteOwnerRole = "male";
      }
      recentNarration = `${recentNarration} ${tail}`.slice(-320);
    } else if (!foundQuote && para) {
      rawPieces.push({ role: "narrator", text: para, isQuote: false });
      recentNarration = `${recentNarration} ${para}`.slice(-320);
    }
  }

  return rawPieces.map((piece, idx) => {
    const role = roleOverrides?.[idx] ?? piece.role;
    const nextPiece = rawPieces[idx + 1]
      ? {
          role: roleOverrides?.[idx + 1] ?? rawPieces[idx + 1].role,
          isQuote: rawPieces[idx + 1].isQuote,
        }
      : undefined;
    return {
      id: `seg-${idx + 1}`,
      role,
      text: piece.text,
      cue:
        role === "narrator"
          ? undefined
          : piece.cue || buildQuoteActingCue("", piece.text, role),
      isQuote: piece.isQuote,
      pauseAfterMs: getPauseAfterSegment({ role, isQuote: piece.isQuote }, nextPiece),
    };
  });
}

/**
 * Groups consecutive narrator (or same-character) segments up to `maxChars` so
 * synthesis makes minimal API calls while preserving exact speaker boundaries and pauses.
 */
export function buildMultiVoiceSynthesisQueue(
  segments: DramaScriptSegment[],
  maxChars = DEFAULT_TTS_CHUNK_MAX_CHARS
): DramaScriptSegment[] {
  if (segments.length === 0) return [];
  const merged: DramaScriptSegment[] = [];

  for (const seg of segments) {
    const cleanText = seg.text.trim();
    if (!cleanText) continue;

    // Split an oversized single segment into bounded sub-chunks on the same role
    if (cleanText.length > maxChars) {
      const subChunks = chunkScriptForSynthesis(cleanText, maxChars);
      subChunks.forEach((sub, sIdx) => {
        merged.push({
          ...seg,
          id: `${seg.id}-${sIdx + 1}`,
          text: sub.text,
          pauseAfterMs: sIdx === subChunks.length - 1 ? seg.pauseAfterMs : 160,
        });
      });
      continue;
    }

    const prev = merged[merged.length - 1];
    const canMergeWithPrev =
      prev &&
      prev.role === seg.role &&
      !prev.isQuote &&
      !seg.isQuote &&
      prev.text.length + seg.text.length + 2 <= maxChars;

    if (canMergeWithPrev) {
      prev.text = `${prev.text}\n\n${cleanText}`;
      prev.pauseAfterMs = seg.pauseAfterMs;
    } else {
      merged.push({ ...seg, text: cleanText });
    }
  }

  return merged;
}

const FIRST_PERSON_FEMALE_RE =
  /\b(bilang (isang )?(ate|nanay|mama|ina|lola|tita|babae|asawa)|ako ay (babae|ate|nanay|mama|lola)|ang asawa kong lalaki|buntis ako|nanganak ako)\b/i;

const FIRST_PERSON_MALE_RE =
  /\b(bilang (isang )?(kuya|tatay|papa|ama|lolo|tito|lalaki)|ako ay (lalaki|kuya|tatay|papa|lolo)|ako si juan|ang asawa kong babae)\b/i;

export interface CastDetectionSummary {
  narratorGender: "male" | "female";
  narratorReason: string;
  recommendedNarratorVoiceId: string;
  counts: { narrator: number; male: number; female: number };
  rolesPresent: MultiVoiceRole[];
  summaryLabel: string;
  recommendedMode: "single" | "multi";
}

/**
 * Inspects a script's narration and parsed dialogue segments to auto-detect
 * narrator gender and which character roles (Narrator / Male / Female) appear.
 */
export function detectCastSummary(
  rawScript: string,
  segments?: DramaScriptSegment[]
): CastDetectionSummary {
  const parsed = segments ?? parseMultiVoiceScript(rawScript);
  const counts = { narrator: 0, male: 0, female: 0 };
  for (const seg of parsed) {
    counts[seg.role] += 1;
  }

  const narrationText = parsed
    .filter((s) => s.role === "narrator")
    .map((s) => s.text)
    .join(" ");

  let narratorGender: "male" | "female" = "male";
  let narratorReason = "Host narrator (Juan)";
  let recommendedNarratorVoiceId = "fil-PH-Studio-Juan";

  if (FIRST_PERSON_FEMALE_RE.test(narrationText)) {
    narratorGender = "female";
    narratorReason = "First-person female narrator detected";
    recommendedNarratorVoiceId = "fil-PH-Female-Ate";
  } else if (FIRST_PERSON_MALE_RE.test(narrationText)) {
    narratorGender = "male";
    narratorReason = "First-person male narrator detected";
    recommendedNarratorVoiceId = "fil-PH-Studio-Juan";
  }

  const rolesPresent: MultiVoiceRole[] = [];
  if (counts.narrator > 0) rolesPresent.push("narrator");
  if (counts.male > 0) rolesPresent.push("male");
  if (counts.female > 0) rolesPresent.push("female");

  const hasDialogue = counts.male > 0 || counts.female > 0;
  let summaryLabel = "No script yet";
  if (parsed.length > 0) {
    if (!hasDialogue) {
      summaryLabel = `Narrator only (${narratorGender === "female" ? "Female" : "Male"})`;
    } else {
      const parts = rolesPresent.map((r) =>
        r === "narrator" ? "Narrator" : r === "female" ? "Female" : "Male"
      );
      summaryLabel = parts.join(" + ");
    }
  }

  return {
    narratorGender,
    narratorReason,
    recommendedNarratorVoiceId,
    counts,
    rolesPresent,
    summaryLabel,
    recommendedMode: hasDialogue ? "multi" : "single",
  };
}
