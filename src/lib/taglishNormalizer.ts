/**
 * Non-destructive trilingual TTS text normalizer for fluent Tagalog,
 * Philippine Spanish loanwords, and Pinoy English (Taglish).
 * Applied ONLY to the payload sent to TTS engines — never alters the script
 * displayed in the editor or exported to .srt captions.
 */

const TAGALOG_MARKER_REGEX =
  /\b(ang|ng|mga|sa|na|nang|yung|iyan|iyon|ito|kami|tayo|kayo|sila|ako|ikaw|siya|niya|namin|natin|nila|kasi|pero|kaya|dahil|parang|naman|talaga|tapos|bago|noong|ngayon|bukas|kahapon|dito|doon|dyan|diyan|kung|pag|kapag|habang|para|mula|hanggang|walang|wala|may|meron|mayroon|oo|hindi|pwede|puwede|basta|grabe|sobra|alam|gusto|tuwing|disyembre|pasko|misa|simbang|pilipino|pilipinas|kastila|panahon|araw|gabi|bakit|siyam|kultura|tradisyon)\b/i;

const ENGLISH_MARKER_REGEX =
  /\b(the|and|for|with|that|this|from|have|your|about|into|when|what|which|because|really|actually|basically|system|video|tech|battery|update|check|save|share|download|upload|online|studio|project|percent|pesos|explore|learn|innovate|history|culture|science|energy|modern|design|engineering)\b/i;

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
  [/\bCBCP\b/g, "C-B-C-P"],
  [/\bDepEd\b/g, "Dep-Ed"],
  [/\bDOH\b/g, "D-O-H"],
  [/\bPNP\b/g, "P-N-P"],
  [/\bAFP\b/g, "A-F-P"],
  [/\bNBI\b/g, "N-B-I"],
  [/\bBIR\b/g, "B-I-R"],
  [/\bDTI\b/g, "D-T-I"],
  [/\bDPWH\b/g, "D-P-W-H"],
  [/\bLTO\b/g, "L-T-O"],
  [/\bMRT\b/g, "M-R-T"],
  [/\bLRT\b/g, "L-R-T"],
  [/\bEDSA\b/g, "Edsa"],
  [/\bNAIA\b/g, "Naiya"],
  [/\bPH\b/g, "P-H"],
];

/**
 * Tagalog iy/uw glides and hyphenated compound phrases that TTS engines
 * frequently split into choppy syllables (e.g. "siyam" -> "si yam").
 */
const TAGALOG_GLIDE_RULES: Array<[RegExp, string]> = [
  [/\balas-una\b/gi, "alas una"],
  [/\balas-dos\b/gi, "alas dos"],
  [/\balas-tres\b/gi, "alas tres"],
  [/\balas-kuwatro\b/gi, "alas kwatro"],
  [/\balas-singko\b/gi, "alas singko"],
  [/\balas-sais\b/gi, "alas sais"],
  [/\balas-siyete\b/gi, "alas syete"],
  [/\balas-otso\b/gi, "alas otso"],
  [/\balas-nuwebe\b/gi, "alas nwebe"],
  [/\balas-diyes\b/gi, "alas dyes"],
  [/\balas-onse\b/gi, "alas onse"],
  [/\balas-dose\b/gi, "alas dose"],
  [/\bsiyam\b/gi, "syam"],
  [/\bkuwatro\b/gi, "kwatro"],
  [/\bsiyete\b/gi, "syete"],
  [/\bnuwebe\b/gi, "nwebe"],
  [/\bdiyes\b/gi, "dyes"],
  [/\bpiyesta\b/gi, "pyesta"],
  [/\bdiyan\b/gi, "dyan"],
  [/\btiyan\b/gi, "tyan"],
  [/\bmadaling-araw\b/gi, "madaling araw"],
  [/\baraw-araw\b/gi, "araw araw"],
  [/\bgabi-gabi\b/gi, "gabi gabi"],
  [/\bsari-sari\b/gi, "sari sari"],
  [/\btuwing\b/gi, "twing"],
];

/**
 * Curated Philippine Spanish -> Filipino phonetic spellings (applied only in Tagalog context)
 * so ll -> ly, ñ -> ny, qu -> k, ch -> ts, and j -> soft h sound naturally Filipino.
 */
const PH_SPANISH_PHONETICS: Array<[RegExp, string]> = [
  // Multi-word cultural & historical phrases first
  [/\bMisa de Gallo\b/gi, "Misa de Galyo"],
  [/\bMisa de Aguinaldo\b/gi, "Misa de Aginaldo"],
  [/\bNoche Buena\b/gi, "Notse Bwena"],
  [/\bMedia Noche\b/gi, "Medya Notse"],
  [/\bSanto Niño\b/gi, "Santo Ninyo"],
  [/\bLas Piñas\b/gi, "Las Pinyas"],
  [/\bSan Jose\b/gi, "San Hose"],
  [/\bSan Juan\b/gi, "San Hwan"],
  [/\bSan Joaquin\b/gi, "San Hwakin"],
  [/\bJose Rizal\b/gi, "Hose Rizal"],
  [/\bSemana Santa\b/gi, "Semana Santa"],
  // Spanish ll -> ly
  [/\bGallo\b/gi, "Galyo"],
  [/\bGalleon\b/gi, "Galyon"],
  [/\bcalle\b/gi, "kalye"],
  [/\bcaballo\b/gi, "kabalyo"],
  [/\bcastillo\b/gi, "kastilyo"],
  [/\bapellido\b/gi, "apelyido"],
  [/\bpaella\b/gi, "paelya"],
  [/\btortilla\b/gi, "tortilya"],
  [/\bsilla\b/gi, "silya"],
  [/\bvalle\b/gi, "balye"],
  [/\bpollo\b/gi, "polyo"],
  [/\bllave\b/gi, "lyabe"],
  [/\bCordillera\b/gi, "Kordilyera"],
  [/\bMagallanes\b/gi, "Magalyanes"],
  // Spanish ñ -> ny
  [/\bNiño\b/gi, "Ninyo"],
  [/\bNiña\b/gi, "Ninya"],
  [/\bSeñorita\b/gi, "Senyorita"],
  [/\bSeñora\b/gi, "Senyora"],
  [/\bSeñor\b/gi, "Senyor"],
  [/\bDoña\b/gi, "Donya"],
  [/\bPiña\b/gi, "Pinya"],
  [/\bCañon\b/gi, "Kanyon"],
  [/\bEspaña\b/gi, "Espanya"],
  [/\bParañaque\b/gi, "Paranyake"],
  [/\bMalacañang\b/gi, "Malakanyang"],
  [/\bPeñafrancia\b/gi, "Penyafransya"],
  // Spanish qu / j / cultural terms
  [/\bQuiapo\b/gi, "Kyapo"],
  [/\bQuezon\b/gi, "Kezon"],
  [/\bQuirino\b/gi, "Kirino"],
  [/\bpueblo\b/gi, "pweblo"],
  [/\bfiesta\b/gi, "pyesta"],
  [/\bhacienda\b/gi, "asyenda"],
  [/\bencomienda\b/gi, "enkomyenda"],
];

function preserveInitialCase(matched: string, replacement: string): string {
  if (!matched) return replacement;
  if (matched === matched.toUpperCase() && /[A-Z]/.test(matched)) {
    return replacement.toLowerCase();
  }
  if (matched[0] === matched[0].toUpperCase() && matched[0] !== matched[0].toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

export function hasTagalogContext(text: string): boolean {
  return TAGALOG_MARKER_REGEX.test(text);
}

export function hasTaglishMix(text: string): boolean {
  return TAGALOG_MARKER_REGEX.test(text) && ENGLISH_MARKER_REGEX.test(text);
}

export function normalizeTaglishForTts(rawText: string): string {
  let out = rawText
    .replace(/\r\n/g, "\n")
    // Strip Markdown heading markers and bold/italic wrappers so TTS doesn't read them
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s*—\s*/g, ", ");

  const tagalog = hasTagalogContext(out);

  // Currency: ₱1,500 or PHP 1,500 -> 1500 pesos
  out = out.replace(/(?:₱|\bPHP\s*|\bPhp\s*)(\d[\d,]*(?:\.\d+)?)/g, (_m, num: string) => {
    const cleanNum = num.replace(/,/g, "");
    return `${cleanNum} pesos`;
  });

  // Percentage: 85% -> 85 percent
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

  // Tagalog glides & Philippine Spanish loanword phonetics (only when Tagalog context is present)
  if (tagalog) {
    for (const [pattern, replacement] of PH_SPANISH_PHONETICS) {
      out = out.replace(pattern, (m) => preserveInitialCase(m, replacement));
    }
    for (const [pattern, replacement] of TAGALOG_GLIDE_RULES) {
      out = out.replace(pattern, (m) => preserveInitialCase(m, replacement));
    }
  }

  // Spaced Philippine acronyms so TTS pronounces each letter cleanly
  for (const [pattern, replacement] of ACRONYM_EXPANSIONS) {
    out = out.replace(pattern, replacement);
  }

  return out.replace(/[ \t]{2,}/g, " ").trim();
}
