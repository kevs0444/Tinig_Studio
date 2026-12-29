export type PaceOption = "measured" | "natural" | "brisk";

export type TargetDurationSeconds = 30 | 60 | 90 | 120;
export type TargetDurationOption = "auto" | TargetDurationSeconds;

export const TARGET_DURATION_OPTIONS: {
  id: TargetDurationOption;
  label: string;
  seconds: TargetDurationSeconds | null;
  recommendedWords: number | null;
}[] = [
  { id: "auto", label: "Auto", seconds: null, recommendedWords: null },
  { id: 30, label: "30s", seconds: 30, recommendedWords: 75 },
  { id: 60, label: "1m", seconds: 60, recommendedWords: 150 },
  { id: 90, label: "1m 30s", seconds: 90, recommendedWords: 225 },
  { id: 120, label: "2m", seconds: 120, recommendedWords: 300 },
];

export interface VoiceProfile {
  id: string;
  label: string;
  locale: string;
  gender: "Male" | "Female";
  role: string;
  description: string;
  defaultStyle: string;
  defaultBroadcastWarmth?: boolean;
}

export interface StylePreset {
  id: string;
  label: string;
  instruction: string;
}

export const SAMPLE_PROJECT_TITLE = "Taguig & BGC: System Shapers";

export const SAMPLE_SCRIPT = `Alam mo ba na bago pa tayo makakita ng matataas na gusali sa Bonifacio Global City, ang Taguig ay isang simpleng bayang malapit sa lawa?

Noong unang panahon, maraming mamamayan dito ang nabubuhay sa pamamagitan ng pangingisda at pagsasaka. Sinasabing nagmula ang pangalang Taguig sa salitang “taga-giik,” na tumutukoy sa mga taong naghihiwalay ng palay mula sa uhay.

Noong 1587, kinilala ang Taguig bilang isang pueblo noong panahon ng mga Espanyol.

Lumipas ang maraming taon, at naging mahalagang bahagi rin ng kasaysayan nito ang Fort Bonifacio, na dating isang malawak na military reservation.

Pero nagbago ang lahat nang simulan ang pagpapalit-gamit sa mga dating lupang militar noong dekada nobenta.

Sa paglikha ng Bases Conversion and Development Authority noong 1992, nagsimula ang mas malawak na pagpapaunlad sa dating Fort Bonifacio.

Dito unti-unting nabuo ang Bonifacio Global City, na kilala natin ngayon bilang BGC.

Mula sa dating lupang militar, naging sentro ito ng negosyo, teknolohiya, pamimili, at modernong pamumuhay.

At noong 2004, tuluyang niratipikahan ng mga botante ang pagiging lungsod ng Taguig.

Kaya sa susunod na mamasyal ka sa BGC, tandaan mo: sa likod ng bawat skyscraper, may kuwentong puno ng kasaysayan.

Ako si Juan, at ito ang System Shapers!

EXPLORE. LEARN. INNOVATE.`;

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: "fil-PH-Studio-Juan",
    label: "fil-PH-Studio-Juan",
    locale: "fil-PH",
    gender: "Male",
    role: "Pinoy Taglish Host (Juan)",
    description:
      "Fluent Metro Manila Tagalog with natural Pinoy-accented English code-switching (Orus + Broadcast Mic Warmth).",
    defaultStyle:
      "Speak like a fluent Metro Manila Filipino creator host (Juan). Flowing native Tagalog with natural Pinoy-accented English code-switching and warm chesty resonance—never switch into an American accent on English words.",
    defaultBroadcastWarmth: true,
  },
  {
    id: "fil-PH-Pinoy-Deep",
    label: "fil-PH-Pinoy-Deep",
    locale: "fil-PH",
    gender: "Male",
    role: "Deep Pinoy Broadcaster",
    description:
      "Slightly deeper Metro Manila broadcast narrator for Tagalog & Taglish documentaries (Alnilam + Broadcast Mic Warmth).",
    defaultStyle:
      "Steady, resonant Metro Manila Filipino documentary broadcaster with fluent Tagalog rhythm and natural Philippine-accented English on mixed terms.",
    defaultBroadcastWarmth: true,
  },
  {
    id: "fil-PH-Standard-C",
    label: "fil-PH-Standard-C",
    locale: "fil-PH",
    gender: "Male",
    role: "Standard Narrator",
    description: "Warm, steady male Tagalog narrator built for clear everyday storytelling.",
    defaultStyle:
      "Clear, fluent Filipino male narration with natural Tagalog vowels and smooth Pinoy English handling.",
    defaultBroadcastWarmth: false,
  },
  {
    id: "fil-PH-Standard-D",
    label: "fil-PH-Standard-D",
    locale: "fil-PH",
    gender: "Male",
    role: "Broadcast Anchor",
    description: "Deeper, resonant male voice suited for documentaries, news, and announcements.",
    defaultStyle:
      "Authoritative Filipino broadcast voice with poised Tagalog pacing and consistent Philippine accent on English terms.",
    defaultBroadcastWarmth: true,
  },
  {
    id: "fil-PH-Male-Kuya",
    label: "fil-PH-Male-Kuya",
    locale: "fil-PH",
    gender: "Male",
    role: "Character — Young Male",
    description:
      "Expressive younger Filipino male dialogue voice (Puck), distinct from Juan for drama scenes.",
    defaultStyle:
      "Speak as a natural young adult Filipino man in a realistic conversation—clear Metro Manila Tagalog, conversational cadence, expressive emotion, never theatrical or robotic.",
    defaultBroadcastWarmth: false,
  },
  {
    id: "fil-PH-Female-Ate",
    label: "fil-PH-Female-Ate",
    locale: "fil-PH",
    gender: "Female",
    role: "Character — Warm Ate / Nanay",
    description:
      "Gentle, sincere Filipino female voice (Kore) ideal for Ate, Nanay, Lola, and emotional letters.",
    defaultStyle:
      "Speak as a warm, gentle, caring Filipina (Ate/Nanay) with pure Metro Manila Tagalog vowels, soft intimate tone, and sincere heartfelt emotion.",
    defaultBroadcastWarmth: true,
  },
  {
    id: "fil-PH-Female-Tala",
    label: "fil-PH-Female-Tala",
    locale: "fil-PH",
    gender: "Female",
    role: "Character — Young Pinay",
    description:
      "Bright, youthful Filipina voice (Zephyr) for sisters, daughters, friends, and light dialogue.",
    defaultStyle:
      "Speak as a natural, expressive young Filipina with fluent Metro Manila Tagalog cadence and warm conversational clarity.",
    defaultBroadcastWarmth: false,
  },
];

export const STYLE_PRESETS: StylePreset[] = [
  {
    id: "taglish",
    label: "Pinoy Taglish",
    instruction:
      "Fluent Metro Manila Pinoy Taglish host. Keep one consistent Filipino voice across Tagalog and English words—smooth native Tagalog cadence, Philippine-accented English pronunciation (pure vowels, light tapped r, crisp t/d/p/k), lively kuya-style hook energy, and zero sudden American accent shift.",
  },
  {
    id: "broadcaster",
    label: "Pinoy Broadcaster",
    instruction:
      "Charismatic Philippine TV/radio documentary and explainer broadcaster (Metro Manila Tagalog). Warm chesty resonance, crisp fluent Filipino cadence, Pinoy-accented English on loanwords, and confident studio delivery.",
  },
  {
    id: "documentary",
    label: "Documentary",
    instruction:
      "Engaging Filipino mini-documentary narrator, warm and expressive with fluent Tagalog phrasing, natural Philippine English on proper nouns, and clear emphasis on key moments.",
  },
  {
    id: "creator",
    label: "Creator Host",
    instruction:
      "Charismatic Filipino video host, lively conversational Taglish rhythm, punchy hook energy, and effortless flow for short-form Reels and Shorts.",
  },
  {
    id: "explainer",
    label: "News & Explainer",
    instruction:
      "Crisp, poised Filipino broadcast and educational tone with fluent Tagalog linkers and clear Philippine-accented articulation of English terms, numbers, and acronyms.",
  },
];
