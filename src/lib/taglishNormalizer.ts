/**
 * Non-destructive trilingual TTS text normalizer & script profiler
 * for fluent Tagalog, Philippine Spanish loanwords, and Pinoy English (Taglish).
 *
 * Combines:
 *   1. User custom rules + shared baseline lexicon (src/data/pronunciationLexicon.json)
 *   2. Productive algorithmic rules (Tagalog iy/uw glides, Spanish ñ/ll/qu/h with English guardlist,
 *      titles/abbreviations, scientific units, currency, reduplications, glottal-stop preservation)
 *   3. Dynamic language-mix & genre profiler (analyzeScriptProfile) for prosody coaching
 *
 * Applied ONLY to the payload sent to TTS engines — never alters the script
 * displayed in the editor or exported to .srt captions.
 */
import lexiconData from "../data/pronunciationLexicon.json";
import type { AppliedPronunciationFix, PronunciationRule } from "../types";

export const BASELINE_PRONUNCIATION_RULES: PronunciationRule[] = (
  lexiconData.rules as PronunciationRule[]
).map((r) => ({ ...r }));

const TAGALOG_MARKER_REGEX =
  /\b(ang|ng|mga|sa|na|nang|yung|iyan|iyon|ito|kami|tayo|kayo|sila|ako|ikaw|siya|niya|namin|natin|nila|kasi|pero|kaya|dahil|parang|naman|talaga|tapos|bago|noong|ngayon|bukas|kahapon|dito|doon|dyan|diyan|kung|pag|kapag|habang|para|mula|hanggang|walang|wala|may|meron|mayroon|oo|hindi|pwede|puwede|basta|grabe|sobra|alam|gusto|tuwing|disyembre|pasko|misa|simbang|pilipino|pilipinas|kastila|panahon|araw|gabi|bakit|siyam|kultura|tradisyon|huwag|kahit|lumapit|nakita|kuwentong)\b/i;

const TAGALOG_TOKEN_SET = new Set([
  "ang", "ng", "mga", "sa", "na", "nang", "yung", "iyan", "iyon", "ito",
  "kami", "tayo", "kayo", "sila", "ako", "ikaw", "siya", "niya", "namin",
  "natin", "nila", "kasi", "pero", "kaya", "dahil", "parang", "naman",
  "talaga", "tapos", "bago", "noong", "ngayon", "bukas", "kahapon", "dito",
  "doon", "dyan", "diyan", "kung", "pag", "kapag", "habang", "para", "mula",
  "hanggang", "walang", "wala", "may", "meron", "mayroon", "oo", "hindi",
  "pwede", "puwede", "basta", "grabe", "sobra", "alam", "gusto", "tuwing",
  "disyembre", "pasko", "misa", "simbang", "pilipino", "pilipinas", "kastila",
  "panahon", "araw", "gabi", "bakit", "siyam", "kultura", "tradisyon", "isang",
  "din", "rin", "lang", "pa", "ba", "ni", "kay", "at", "o", "mo", "ko", "ka",
  "daw", "raw", "ay", "saan", "sino", "ano", "paano", "kailan", "bilang",
  "ayon", "tungkol", "unang", "bawat", "totoo", "kwento", "kuwento", "bahagi",
  "bansa", "tao", "buhay", "bahay", "aralin", "tandaan", "sabi", "minsan",
  "huwag", "kahit", "lumapit", "nakita",
]);

const ENGLISH_TOKEN_SET = new Set([
  "the", "and", "for", "with", "that", "this", "from", "have", "your", "about",
  "into", "when", "what", "which", "because", "really", "actually", "basically",
  "system", "video", "tech", "battery", "update", "check", "save", "share",
  "download", "upload", "online", "studio", "project", "percent", "pesos",
  "explore", "learn", "innovate", "history", "culture", "science", "energy",
  "modern", "design", "engineering", "reliability", "electric", "budget",
  "backup", "purely", "english", "sentence", "without", "filipino", "linkers",
  "shapers", "is", "are", "was", "were", "be", "to", "of", "in", "on", "it",
  "you", "we", "they", "not", "or", "by", "as", "an", "so", "if", "but",
  "realize", "install", "login", "order", "open", "edit", "export", "import",
]);

const ENGLISH_MARKER_REGEX =
  /\b(the|and|for|with|that|this|from|have|your|about|into|when|what|which|because|really|actually|basically|system|video|tech|battery|update|check|save|share|download|upload|online|studio|project|percent|pesos|explore|learn|innovate|history|culture|science|energy|modern|design|engineering)\b/i;

/**
 * English words containing "ll" or "qu" that MUST NEVER be rewritten by Spanish rules.
 */
const ENGLISH_LL_QU_GUARD = new Set([
  "yellow", "hello", "fellow", "follow", "hollow", "pillow", "swallow", "willow",
  "shallow", "allow", "all", "ball", "call", "fall", "hall", "mall", "small",
  "tall", "wall", "bell", "cell", "fell", "hell", "sell", "shell", "smell",
  "spell", "swell", "tell", "well", "bill", "chill", "drill", "fill", "grill",
  "hill", "kill", "mill", "pill", "skill", "still", "till", "will", "bull",
  "full", "null", "pull", "doll", "poll", "roll", "scroll", "toll", "troll",
  "dull", "skull", "install", "overall", "recall", "baseball", "football",
  "basketball", "volleyball", "million", "billion", "trillion", "dollar",
  "dollars", "collar", "pillar", "cellar", "stellar", "umbrella", "vanilla",
  "gorilla", "thriller", "killer", "filler", "seller", "caller", "teller",
  "roller", "wallet", "pallet", "bullet", "ballet", "mallet", "valley", "alley",
  "galley", "trolley", "volley", "pulley", "gallery", "allergy", "allergic",
  "satellite", "challenge", "college", "village", "collage", "collect",
  "collection", "collector", "collapse", "collaborate", "colleague", "allocate",
  "alligator", "illusion", "illustrate", "illness", "illegal", "illuminate",
  "intelligent", "intelligence", "excellence", "excellent", "parallel",
  "syllable", "caterpillar", "chancellor", "controller", "propeller", "stroller",
  "swollen", "pollen", "fallen", "sullen", "woollen", "balloon", "ballot",
  "ballad", "really", "actually", "finally", "totally", "locally", "usually",
  "naturally", "basically", "especially", "literally", "generally", "personally",
  "officially", "originally", "physically", "mentally", "culturally", "socially",
  "fully", "only", "daily", "silly", "billy", "jelly", "belly", "rally", "tally",
  "ally", "dolly", "folly", "holly", "jolly", "lolly", "molly", "polly", "bully",
  "gully", "chilly", "hilly", "willy", "calling", "falling", "selling", "telling",
  "rolling", "willing", "filling", "killing", "polling", "pulling", "following",
  "allowing", "installed", "called", "filled", "killed", "pulled", "rolled",
  "spelled", "travelled", "cancelled", "apollo", "cello", "marshmallow",
  "halloween", "wallace", "dallas", "william", "sullivan", "miller", "keller",
  "heller", "allen", "ellen", "collins",
  // -qu- words
  "question", "questions", "quest", "quick", "quickly", "quicker", "quiet",
  "quietly", "quite", "quit", "quiz", "queen", "queer", "quench", "query",
  "queue", "quilt", "quaint", "quake", "qualify", "quality", "quantity",
  "quantum", "quarantine", "quarrel", "quarry", "quart", "quarter", "quartet",
  "quartz", "quash", "quasi", "quiver", "quota", "quote", "quotes", "quoted",
  "quotient", "request", "requested", "require", "required", "requires",
  "requirement", "acquire", "acquired", "inquire", "inquiry", "sequence",
  "consequence", "consequently", "frequent", "frequently", "frequency", "eloquent",
  "technique", "techniques", "unique", "uniquely", "antique", "boutique",
  "critique", "mystique", "physique", "clique", "oblique", "opaque", "plaque",
  "torque", "marquee", "mosque", "basque", "masque", "casque", "bisque", "risque",
  "cheque", "equipment", "equip", "equipped", "equivalent", "equal", "equality",
  "equally", "equate", "equation", "equator", "equilibrium", "equity", "adequate",
  "inadequate", "liquid", "liquor", "liquefy", "mosquito", "conquer", "conquest",
  "banquet", "bouquet", "croquet", "etiquette", "racquet", "parquet", "briquette",
  "coquette", "silhouette", "tourniquet", "square", "squash", "squat", "squeak",
  "squeal", "squeeze", "squid", "squint", "squire", "squirm", "squirrel", "squirt",
  "squad", "squadron", "squalor", "aquarium", "aquatic", "aqueduct", "aquifer",
  "ubiquitous", "antiquity", "iniquity", "obliquely", "colloquial", "soliloquy",
  "ventriloquist", "relinquish", "vanquish", "delinquent", "tranquil", "tranquility",
  "disqualify", "unqualified", "earthquake", "mannequin", "harlequin", "sequin",
  "sequel", "sequoia", "triquetra", "marquis", "reliquary",
]);

/**
 * Tagalog iy/uw words kept untouched (or handled explicitly by lexicon/curated phrases)
 * because automatic consonant+y/w compression would sound unnatural.
 */
const GLIDE_EXCEPTION_WORDS = new Set([
  "siya", "niya", "iyon", "iyan", "iyong", "iyun", "iyak", "iyakan", "iyakin",
  "kanya", "kaniya", "huwag", "buwaya", "liwanag", "nagliliwanag", "biya",
  "buhay", "kuya", "tiya", "tiyo", "miyembro", "miyerkules", "biyenan", "diyos",
  "diwa", "hiwaga", "mahiwaga", "hiyas", "hiyaw", "kiya", "liyamado", "niyog",
  "piyano", "piyansa", "riya", "tiyak", "tiyakin", "tiyempo", "tiyuhin",
  "tiyahin", "uwak", "uwi", "uwian", "buwis", "buwisit", "duwag", "duwende",
  "guwang", "huwad", "kuwadro", "kuwago", "kuweba", "luwag", "luwal", "luwas",
  "puwang", "puwersa", "suwag", "suway", "suweldo", "tuwa", "tuwad", "tuwid",
  "tuwina", "kawal", "tuyong", "siyon",
]);

const SPANISH_H_SILENT = new Set([
  "hacienda", "hermano", "hermana", "hermanos", "hostia", "hidalgo", "huerto",
]);

const ACRONYM_AND_UNIT_EXPANSIONS: Array<[RegExp, string]> = [
  [/(\d+(?:\.\d+)?)\s*°\s*C\b/g, "$1 degrees Celsius"],
  [/(\d+(?:\.\d+)?)\s*°\s*F\b/g, "$1 degrees Fahrenheit"],
  [/\bCO2\b/g, "C-O-two"],
  [/\bH2O\b/g, "H-two-O"],
  [/\bO2\b/g, "O-two"],
  [/\bATP\b/g, "A-T-P"],
  [/\bDNA\b/g, "D-N-A"],
  [/\bRNA\b/g, "R-N-A"],
  [/\bUV\b/g, "U-V"],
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

const CURATED_PH_PHRASES: Array<[RegExp, string]> = [
  [/\bMisa de Gallo\b/gi, "Misa de Galyo"],
  [/\bMisa de Aguinaldo\b/gi, "Misa de Aginaldo"],
  [/\bNoche Buena\b/gi, "Notse Bwena"],
  [/\bMedia Noche\b/gi, "Medya Notse"],
  [/\bSanto Niño\b/gi, "Santo Ninyo"],
  [/\bSan Jose\b/gi, "San Hose"],
  [/\bSan Juan\b/gi, "San Hwan"],
  [/\bSan Joaquin\b/gi, "San Hwakin"],
  [/\bJose Rizal\b/gi, "Hose Rizal"],
  [/\bmadaling-araw\b/gi, "madaling araw"],
  [/\bsiyam\b/gi, "syam"],
  [/\btuwing\b/gi, "twing"],
  [/\bsiyempre\b/gi, "syempre"],
  [/\bnuwebe\b/gi, "nwebe"],
  [/\bsiyete\b/gi, "syete"],
  [/\bkuwatro\b/gi, "kwatro"],
  [/\bdiyes\b/gi, "dyes"],
  [/\bdiyan\b/gi, "dyan"],
  [/\btiyan\b/gi, "tyan"],
  [/\bpiyesta\b/gi, "pyesta"],
  [/\bfiesta\b/gi, "pyesta"],
  [/\bpueblo\b/gi, "pweblo"],
  [/\bhacienda\b/gi, "asyenda"],
  [/\bencomienda\b/gi, "enkomyenda"],
  [/\bhermano\b/gi, "ermano"],
  [/\bhermana\b/gi, "ermana"],
  [/\bhostia\b/gi, "ostya"],
  [/\bcalle\b/gi, "kalye"],
  [/\bcaballo\b/gi, "kabalyo"],
  [/\bcastillo\b/gi, "kastilyo"],
  [/\bCañon\b/gi, "Kanyon"],
  [/\bEspaña\b/gi, "Espanya"],
  [/\bMalacañang\b/gi, "Malakanyang"],
  [/\bCordillera\b/gi, "Kordilyera"],
  [/\bQuiapo\b/gi, "Kyapo"],
  [/\bQuezon\b/gi, "Kezon"],
  [/\bQuirino\b/gi, "Kirino"],
  [/\bSiquijor\b/gi, "Sikihor"],
  [/\bParañaque\b/gi, "Paranyake"],
  [/\bLas Piñas\b/gi, "Las Pinyas"],
  [/\bPeñafrancia\b/gi, "Penyafransya"],
  [/\bMagallanes\b/gi, "Magalyanes"],
  [/\bGalleon\b/gi, "Galyon"],
];

export type DetectedLanguageMode = "tagalog" | "taglish" | "english" | "trilingual";
export type DetectedScriptGenre =
  | "folklore"
  | "historical"
  | "science"
  | "cultural"
  | "conversational";

export interface ScriptProfile {
  detectedMode: DetectedLanguageMode;
  detectedGenre: DetectedScriptGenre;
  tagalogPercent: number;
  englishPercent: number;
  spanishCount: number;
  dynamicStyleCue: string;
  summaryLabel: string;
}

export interface NormalizeTaglishOptions {
  customRules?: PronunciationRule[];
  includeBaselineLexicon?: boolean;
}

export interface NormalizeTaglishDetailedResult {
  text: string;
  appliedFixes: AppliedPronunciationFix[];
  lexiconNotes: string[];
}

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

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildRuleRegex(written: string, caseSensitive: boolean): RegExp {
  const escaped = escapeRegExp(written);
  const startBound = /^[A-Za-z0-9]/.test(written) ? "\\b" : "";
  const endBound = /[A-Za-z0-9]$/.test(written) ? "\\b" : "";
  return new RegExp(`${startBound}${escaped}${endBound}`, caseSensitive ? "g" : "gi");
}

export function applyPronunciationRules(
  text: string,
  rules: PronunciationRule[],
  isTagalog: boolean,
  source: AppliedPronunciationFix["source"]
): { text: string; appliedFixes: AppliedPronunciationFix[]; notes: string[] } {
  let out = text;
  const appliedFixes: AppliedPronunciationFix[] = [];
  const notes: string[] = [];
  const seenFix = new Set<string>();
  const seenNote = new Set<string>();

  for (const rule of rules) {
    if (!rule.enabled) continue;
    if (rule.tagalogOnly && !isTagalog) continue;
    const written = rule.written.trim();
    const spoken = rule.spoken.trim();
    if (!written || !spoken) continue;

    const rx = buildRuleRegex(written, Boolean(rule.caseSensitive));
    let matchedAny = false;
    out = out.replace(rx, (m) => {
      matchedAny = true;
      return rule.caseSensitive ? spoken : preserveInitialCase(m, spoken);
    });

    if (matchedAny) {
      const fixKey = `${written.toLowerCase()}->${spoken.toLowerCase()}`;
      if (written.toLowerCase() !== spoken.toLowerCase() && !seenFix.has(fixKey)) {
        seenFix.add(fixKey);
        appliedFixes.push({
          written,
          spoken,
          source,
          note: rule.note,
        });
      }
      if (rule.note && !seenNote.has(rule.note)) {
        seenNote.add(rule.note);
        notes.push(`${written}: ${rule.note}`);
      }
    }
  }

  return { text: out, appliedFixes, notes };
}

/**
 * Parse lines like `Magayon = Ma-ga-yon` or `Bibingka -> Bi-bing-ka` from Pronunciation Notes
 * so custom fixes work across both Gemini TTS and ElevenLabs.
 */
export function parseCustomPronunciationOverrides(notes: string): PronunciationRule[] {
  if (!notes.trim()) return [];
  const rules: PronunciationRule[] = [];
  const seen = new Set<string>();

  for (const rawLine of notes.replace(/\r\n/g, "\n").split("\n")) {
    const line = rawLine.trim().replace(/^[-*•]\s*/, "");
    if (!line) continue;
    const match = line.match(/^([^=->]{2,48}?)\s*(?:=|->|=>|→)\s*([^=->]{1,64})$/);
    if (!match) continue;
    const written = match[1].trim().replace(/^["']|["']$/g, "");
    const spoken = match[2].trim().replace(/^["']|["']$/g, "");
    if (!written || !spoken || written.toLowerCase() === spoken.toLowerCase()) continue;
    const key = written.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    rules.push({
      id: `note-${rules.length}`,
      written,
      spoken,
      category: "custom",
      enabled: true,
    });
  }
  return rules;
}

function transformTagalogSpanishToken(token: string): string {
  const lower = token.toLowerCase();
  if (lower.length < 4) return token;
  if (ENGLISH_TOKEN_SET.has(lower) || ENGLISH_LL_QU_GUARD.has(lower)) {
    return token;
  }

  let next = lower;

  // 1. Any Spanish ñ -> ny (works for every unseen surname/town: Biñan, Osmeña, Baños, Castañeda)
  if (next.includes("ñ")) {
    next = next.replace(/ñ/g, "ny");
  }

  // 2. Spanish-patterned intervocalic ll -> ly (e.g. Gallo, Caballero, Villanueva, Padilla, Estrella)
  if (/[aeiou]ll[aeiou]/.test(next)) {
    next = next.replace(/([aeiou])ll([aeiou])/g, "$1ly$2");
  }

  // 3. Spanish-patterned qu + e/i -> k (e.g. Enrique, Roque, Duque, esquina, pequeño -> pekenyo)
  if (/qu[ei]/.test(next)) {
    next = next.replace(/qu([ei])/g, "k$1");
  }

  // 4. Silent Spanish initial h- on known cultural words
  if (SPANISH_H_SILENT.has(lower)) {
    next = next.slice(1);
  }

  // 5. Productive Tagalog iy/uw glide compression (e.g. biyahe -> byahe, kuwento -> kwento, suwerte -> swerte)
  if (!GLIDE_EXCEPTION_WORDS.has(lower)) {
    if (/^[bcdfghklmnprstwy]iy[aeou]/.test(next)) {
      next = next.replace(/^([bcdfghklmnprstwy])iy([aeou])/, "$1y$2");
    } else if (/^[bcdfghklmnprstwy]uw[aeio]/.test(next)) {
      next = next.replace(/^([bcdfghklmnprstwy])uw([aeio])/, "$1w$2");
    }
    next = next.replace(
      /^(mag|nag|pag|ma|na|ka|pinaka|nakaka|makaka)([bcdfghklmnprstwy])iy([aeou])/,
      "$1$2y$3"
    );
    next = next.replace(
      /^(mag|nag|pag|ma|na|ka|pinaka|nakaka|makaka)([bcdfghklmnprstwy])uw([aeio])/,
      "$1$2w$3"
    );
  }

  if (next === lower) return token;
  return preserveInitialCase(token, next);
}

export function hasTagalogContext(text: string): boolean {
  return TAGALOG_MARKER_REGEX.test(text);
}

export function hasTaglishMix(text: string): boolean {
  return TAGALOG_MARKER_REGEX.test(text) && ENGLISH_MARKER_REGEX.test(text);
}

export function analyzeScriptProfile(rawText: string): ScriptProfile {
  const words = rawText
    .replace(/[#*_`"]/g, " ")
    .split(/[^A-Za-zÀ-ÖØ-öø-ÿÑñ'-]+/)
    .map((w) => w.trim().toLowerCase())
    .filter((w) => w.length >= 2);

  let tlHits = 0;
  let enHits = 0;
  let esHits = 0;

  for (const w of words) {
    if (TAGALOG_TOKEN_SET.has(w)) {
      tlHits++;
    } else if (ENGLISH_TOKEN_SET.has(w) || ENGLISH_LL_QU_GUARD.has(w)) {
      enHits++;
    }
    if (
      w.includes("ñ") ||
      (/[aeiou]ll[aeiou]/.test(w) && !ENGLISH_LL_QU_GUARD.has(w)) ||
      (/qu[ei]/.test(w) && !ENGLISH_LL_QU_GUARD.has(w)) ||
      w === "gallo" ||
      w === "noche" ||
      w === "buena" ||
      w === "pueblo" ||
      w === "fiesta" ||
      w === "hacienda" ||
      w === "kastila" ||
      w === "nobena" ||
      w === "misa"
    ) {
      esHits++;
    }
  }

  const totalLang = tlHits + enHits;
  const tagalogPercent =
    totalLang > 0 ? Math.round((tlHits / totalLang) * 100) : hasTagalogContext(rawText) ? 80 : 0;
  const englishPercent = 100 - tagalogPercent;

  let detectedMode: DetectedLanguageMode;
  if (tagalogPercent < 15 && !hasTagalogContext(rawText)) {
    detectedMode = "english";
  } else if (esHits >= 2) {
    detectedMode = "trilingual";
  } else if (englishPercent >= 18) {
    detectedMode = "taglish";
  } else {
    detectedMode = "tagalog";
  }

  const low = rawText.toLowerCase();
  let detectedGenre: DetectedScriptGenre = "conversational";
  if (/\b(alamat|duwende|tikbalang|balete|biringan|mahiwaga|diwata|engkanto|pamahiin|aswang|multo|kuwentong-bayan|santelmo)\b/.test(low)) {
    detectedGenre = "folklore";
  } else if (/\b(kasaysayan|kastila|espanyol|espanya|15\d\d|16\d\d|17\d\d|18\d\d|19\d\d|rebolusyon|senador|konstitusyon|pueblo|rizal|bayani|panahon ng)\b/.test(low)) {
    detectedGenre = "historical";
  } else if (/\b(siyentipiko|science|siyensya|energy|geothermal|alitaptap|makahiya|bioluminescence|chemical|elektrisidad|imbentor|teknolohiya|chipset|photosynthesis)\b/.test(low)) {
    detectedGenre = "science";
  } else if (/\b(tradisyon|kultura|pasko|simbang gabi|misa|bagong taon|media noche|noche buena|piyesta|fiesta|bibingka|puto bumbong|kalabaw|pilipino)\b/.test(low)) {
    detectedGenre = "cultural";
  }

  const cueMap: Record<DetectedScriptGenre, string> = {
    folklore:
      "Deliver with intriguing, atmospheric storytelling energy: open with a punchy mysterious hook, lower pitch slightly for suspenseful reveals, and brighten warmly on the closing question.",
    historical:
      "Deliver like an engaging mini-documentary storyteller: crisp, confident, slightly resonant on dates and turning points, with natural pauses before key historical insights.",
    science:
      "Deliver with bright curiosity and clarity: lively hook, crisp articulation on technical/science terms, and an enthusiastic 'aha!' lift when explaining the real reason.",
    cultural:
      "Deliver with warm, nostalgic, relatable Pinoy storytelling: inviting hook energy, friendly conversational warmth on traditions and food, and an upbeat closing CTA.",
    conversational:
      "Deliver with natural, charismatic Pinoy creator-host rhythm: crisp hook energy, expressive rise on questions, and smooth relaxed phrasing.",
  };

  const modeLabel =
    detectedMode === "trilingual"
      ? "Trilingual"
      : detectedMode === "taglish"
        ? "Taglish"
        : detectedMode === "tagalog"
          ? "Tagalog"
          : "English";
  const genreLabel = detectedGenre.charAt(0).toUpperCase() + detectedGenre.slice(1);
  const summaryLabel =
    esHits > 0
      ? `${modeLabel} · TL ${tagalogPercent}% · ES ${esHits} · EN ${englishPercent}% · ${genreLabel}`
      : `${modeLabel} · TL ${tagalogPercent}% · EN ${englishPercent}% · ${genreLabel}`;

  return {
    detectedMode,
    detectedGenre,
    tagalogPercent,
    englishPercent,
    spanishCount: esHits,
    dynamicStyleCue: cueMap[detectedGenre],
    summaryLabel,
  };
}

export function normalizeTaglishForTtsDetailed(
  rawText: string,
  options: NormalizeTaglishOptions = {}
): NormalizeTaglishDetailedResult {
  const includeBaseline = options.includeBaselineLexicon !== false;
  const customRules = options.customRules ?? [];
  const appliedFixes: AppliedPronunciationFix[] = [];
  const lexiconNotes: string[] = [];
  const seenAlgo = new Set<string>();

  const recordAlgo = (written: string, spoken: string) => {
    const w = written.trim();
    const s = spoken.trim();
    if (!w || !s || w.toLowerCase() === s.toLowerCase()) return;
    const key = `${w.toLowerCase()}->${s.toLowerCase()}`;
    if (!seenAlgo.has(key)) {
      seenAlgo.add(key);
      appliedFixes.push({ written: w, spoken: s, source: "algorithmic" });
    }
  };

  let out = rawText
    .replace(/\r\n/g, "\n")
    .replace(/^\s*#{1,6}\s+/gm, "")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\s*—\s*/g, ", ");

  const tagalog = hasTagalogContext(out);

  // 1. User custom rules + baseline lexicon (user rules take precedence)
  const mergedRules: PronunciationRule[] = [...customRules];
  if (includeBaseline) {
    const customKeys = new Set(customRules.map((r) => r.written.trim().toLowerCase()));
    for (const base of BASELINE_PRONUNCIATION_RULES) {
      if (!customKeys.has(base.written.trim().toLowerCase())) {
        mergedRules.push(base);
      }
    }
  }
  if (mergedRules.length > 0) {
    const lexResult = applyPronunciationRules(out, mergedRules, tagalog, "lexicon");
    out = lexResult.text;
    appliedFixes.push(...lexResult.appliedFixes);
    lexiconNotes.push(...lexResult.notes);
  }

  // 2. Common Philippine & English titles/abbreviations
  const titleRules: Array<[RegExp, string]> = [
    [/\bBrgy\.\s*/gi, "Barangay "],
    [/\bMt\.\s*/gi, "Mount "],
    [/\bSta\.\s*/gi, "Santa "],
    [/\bSto\.\s*/gi, "Santo "],
    [/\bSt\.\s*/gi, "Saint "],
    [/\bDr\.\s*/gi, tagalog ? "Doktor " : "Doctor "],
    [/\bDra\.\s*/gi, tagalog ? "Doktora " : "Doctor "],
    [/\bGov\.\s*/gi, tagalog ? "Gobernador " : "Governor "],
    [/\bSen\.\s*/gi, tagalog ? "Senador " : "Senator "],
    [/\bPres\.\s*/gi, tagalog ? "Presidente " : "President "],
    [/\bFr\.\s*/gi, "Father "],
    [/\bRev\.\s*/gi, "Reverend "],
    [/\bAtty\.\s*/gi, "Attorney "],
    [/\bEngr\.\s*/gi, "Engineer "],
    [/\bProf\.\s*/gi, "Professor "],
  ];
  for (const [rx, rep] of titleRules) {
    out = out.replace(rx, (m) => {
      recordAlgo(m.trim(), rep.trim());
      return rep;
    });
  }

  // 3. Currency: ₱1,500 or PHP 1,500 -> 1500 pesos
  out = out.replace(/(?:₱|\bPHP\s*|\bPhp\s*)(\d[\d,]*(?:\.\d+)?)/g, (m, num: string) => {
    const rep = `${num.replace(/,/g, "")} pesos`;
    recordAlgo(m, rep);
    return rep;
  });

  // 4. Percentage: 85% -> 85 percent
  out = out.replace(/(\d+(?:\.\d+)?)\s*%/g, (m, num: string) => {
    const rep = `${num} percent`;
    recordAlgo(m, rep);
    return rep;
  });

  // 5. Ampersand between words
  out = out.replace(/\s+&\s+/g, tagalog ? " at " : " and ");

  // 6. Tagalog 'i-' prefix before English verbs/nouns (i-check -> ih-check)
  out = out.replace(/\bi-([a-zA-Z]{2,})\b/gi, (m, root: string) => {
    const rep = `ih-${root}`;
    recordAlgo(m, rep);
    return rep;
  });

  // 7. Hyphenated Tagalog time/ordinal expressions (alas-kuwatro -> alas kwatro)
  out = out.replace(/\b(alas|ika)-([a-zA-Z]{2,})\b/gi, (m, prefix: string, root: string) => {
    const rep = `${prefix} ${root}`;
    recordAlgo(m, rep);
    return rep;
  });

  // 8. Hyphenated Tagalog prefixes before English/consonant-initial roots (PRESERVE vowel-initial Tagalog glottal stops like pag-asa, mag-aral, pag-ibig!)
  out = out.replace(
    /\b(nag|mag|pag|na|ma|ka|pinaka|nakaka|makaka|paki|pang|pam|pan)-([a-zA-Z]{2,})\b/gi,
    (m, prefix: string, root: string) => {
      const rootLow = root.toLowerCase();
      const startsWithVowel = /^[aeiou]/i.test(root);
      if (startsWithVowel && !ENGLISH_TOKEN_SET.has(rootLow)) {
        return m;
      }
      const rep = `${prefix} ${root}`;
      recordAlgo(m, rep);
      return rep;
    }
  );

  if (tagalog) {
    // Hyphenated Tagalog reduplications including -ng linker (araw-araw -> araw araw, basta-bastang -> basta bastang)
    out = out.replace(/\b([a-zA-Z]{2,})-\1(ng|g)?\b/gi, (m, part: string, suffix: string | undefined) => {
      const rep = `${part} ${part}${suffix ?? ""}`;
      recordAlgo(m, rep);
      return rep;
    });

    // Curated multi-word & high-frequency PH Spanish / Tagalog phrases
    for (const [pattern, replacement] of CURATED_PH_PHRASES) {
      out = out.replace(pattern, (m) => {
        const rep = preserveInitialCase(m, replacement);
        recordAlgo(m, rep);
        return rep;
      });
    }

    // Algorithmic per-token Tagalog glide & Spanish ñ/ll/qu/h transform
    // (Skip already-hyphenated phonetic spellings like San-tel-mo or Bi-ri-ngan via negative lookaround)
    out = out.replace(/(?<![A-Za-zÀ-ÖØ-öø-ÿÑñ-])([A-Za-zÀ-ÖØ-öø-ÿÑñ]{4,})(?![A-Za-zÀ-ÖØ-öø-ÿÑñ-])/g, (token) => {
      const rep = transformTagalogSpanishToken(token);
      if (rep !== token) {
        recordAlgo(token, rep);
      }
      return rep;
    });
  }

  // 9. Scientific units & spaced Philippine acronyms
  for (const [pattern, replacement] of ACRONYM_AND_UNIT_EXPANSIONS) {
    out = out.replace(pattern, (m, ...args: unknown[]) => {
      const rep = replacement.includes("$1")
        ? replacement.replace("$1", String(args[0] ?? ""))
        : replacement;
      recordAlgo(m, rep);
      return rep;
    });
  }

  return {
    text: out.replace(/[ \t]{2,}/g, " ").trim(),
    appliedFixes,
    lexiconNotes,
  };
}

export function normalizeTaglishForTts(
  rawText: string,
  options: NormalizeTaglishOptions = {}
): string {
  return normalizeTaglishForTtsDetailed(rawText, options).text;
}
