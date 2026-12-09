/**
 * Non-destructive TTS text normalizer for fluent Tagalog and Pinoy Taglish.
 * Applied ONLY to the payload sent to TTS engines — never alters the script
 * displayed in the editor or exported to .srt captions.
 */

const TAGALOG_MARKER_REGEX =
  /\b(ang|ng|mga|sa|na|nang|yung|iyan|iyon|ito|kami|tayo|kayo|sila|ako|ikaw|siya|niya|namin|natin|nila|kasi|pero|kaya|dahil|parang|naman|talaga|tapos|bago|noong|ngayon|bukas|kahapon|dito|doon|dyan|kung|pag|kapag|habang|para|mula|hanggang|walang|wala|may|meron|mayroon|oo|hindi|pwede|puwede|basta|grabe|sobra|alam|gusto)\b/i;

const ENGLISH_MARKER_REGEX =
  /\b(the|and|for|with|that|this|from|have|your|about|into|when|what|which|because|really|actually|basically|system|video|tech|battery|update|check|save|share|download|upload|online|studio|project|percent|pesos)\b/i;

const ACRONYM_EXPANSIONS: Array<[RegExp, string]> = [
  [/\bBGC\b/g, "B-G-C"],
  [/\bNCR\b/g, "N-C-R"],
  [/\bLGU\b/g, "L-G-U"],
  [/\bLGUs\b/g, "L-G-Us"],
  [/\bOFW\b/g, "O-F-W"],
  [/\bOFWs\b/g, "O-F-Ws"],
  [/\bMMDA\b/g, "M-M-D-A"],
  [/\bDOST\b/g, "D-O-S-T"],
  [/\bSSS\b/g, "S-S-S"],
  [/\bGSIS\b/g, "G-S-I-S"],
  [/\bTESDA\b/g, "Tesda"],
  [/\bPAGASA\b/g, "Pag-asa"],
  [/\bPH\b/g, "P-H"],
];

export function hasTagalogContext(text: string): boolean {
  return TAGALOG_MARKER_REGEX.test(text);
}

export function hasTaglishMix(text: string): boolean {
  return TAGALOG_MARKER_REGEX.test(text) && ENGLISH_MARKER_REGEX.test(text);
}

export function normalizeTaglishForTts(rawText: string): string {
  let out = rawText
    .replace(/\r\n/g, "\n")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s*—\s*/g, ", ");

  const tagalog = hasTagalogContext(out);

  // Currency: ₱1,500 or PHP 1,500 -> 1500 pesos
  out = out.replace(/(?:₱|\bPHP\s*|\bPhp\s*)(\d[\d,]*(?:\.\d+)?)/g, (_m, num: string) => {
    const cleanNum = num.replace(/,/g, "");
    return `${cleanNum} pesos`;
  });

  // Percentage: 85% -> 85 percent (or porsyento in pure Tagalog, percent works naturally in Taglish)
  out = out.replace(/(\d+(?:\.\d+)?)\s*%/g, "$1 percent");

  // Ampersand between words
  out = out.replace(/\s+&\s+/g, tagalog ? " at " : " and ");

  // Tagalog 'i-' prefix before English verbs/nouns often gets pronounced as English "eye-" (e.g. i-check -> ih-check)
  out = out.replace(
    /\bi-([a-zA-Z]{2,})\b/gi,
    (_m, root: string) => `ih-${root}`
  );

  // Hyphenated Tagalog prefixes before English words (nag-save, mag-update, na-realize) -> smooth syllable break
  out = out.replace(
    /\b(nag|mag|pag|na|ma|ka|pinaka|nakaka|makaka|paki|pang|pam|pan)-([a-zA-Z]{2,})\b/gi,
    (_m, prefix: string, root: string) => `${prefix} ${root}`
  );

  // Spaced Philippine acronyms so TTS pronounces each letter cleanly
  for (const [pattern, replacement] of ACRONYM_EXPANSIONS) {
    out = out.replace(pattern, replacement);
  }

  return out.replace(/[ \t]{2,}/g, " ").trim();
}
