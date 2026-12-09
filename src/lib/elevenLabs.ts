import type { PaceOption } from "@/data/scriptData";
import type {
  ElevenLabsLanguageCode,
  ElevenLabsTaglishMode,
  ElevenLabsVoiceItem,
} from "@/types";
import { estimateScriptDuration } from "@/utils/scriptUtils";

export const DEFAULT_ELEVENLABS_VOICE_ID = "4maDjf0PjDhlVOQdtC1d"; // Juan - System Shapers

export function mapPaceToElevenLabsSpeed(pace: string): number {
  if (pace === "measured") return 0.9;
  if (pace === "brisk") return 1.12;
  return 1.0;
}

export interface ElevenLabsTunedConfig {
  languageCode?: "tl" | "en";
  voiceSettings: {
    stability: number;
    similarity_boost: number;
    style: number;
    use_speaker_boost: boolean;
    speed: number;
  };
}

export function getElevenLabsVoiceSettings(
  mode: ElevenLabsTaglishMode | ElevenLabsLanguageCode = "taglish",
  pace: string = "natural"
): ElevenLabsTunedConfig {
  const speed = mapPaceToElevenLabsSpeed(pace);

  if (mode === "tagalog" || mode === "tl") {
    return {
      languageCode: "tl",
      voiceSettings: {
        stability: 0.55,
        similarity_boost: 0.8,
        style: 0.08,
        use_speaker_boost: true,
        speed,
      },
    };
  }

  if (mode === "english_ph" || mode === "en") {
    return {
      languageCode: "en",
      voiceSettings: {
        stability: 0.48,
        similarity_boost: 0.75,
        style: 0.1,
        use_speaker_boost: true,
        speed,
      },
    };
  }

  if (mode === "auto") {
    return {
      languageCode: undefined,
      voiceSettings: {
        stability: 0.5,
        similarity_boost: 0.75,
        style: 0.12,
        use_speaker_boost: true,
        speed,
      },
    };
  }

  // Default: "taglish" — keep language_code "tl" so English loanwords retain Juan's Filipino accent,
  // with expressive stability + speaker boost for natural Metro Manila Taglish flow.
  return {
    languageCode: "tl",
    voiceSettings: {
      stability: 0.42,
      similarity_boost: 0.78,
      style: 0.15,
      use_speaker_boost: true,
      speed,
    },
  };
}

export function estimateElevenLabsDurationFromAlignment(
  alignment: { character_end_times_seconds?: unknown } | undefined,
  fallbackText: string,
  pace: PaceOption = "natural"
): number {
  const endTimes = alignment?.character_end_times_seconds;
  if (Array.isArray(endTimes) && endTimes.length > 0) {
    let maxEnd = 0;
    for (const val of endTimes) {
      if (typeof val === "number" && Number.isFinite(val) && val > maxEnd) {
        maxEnd = val;
      }
    }
    if (maxEnd > 0) {
      return Math.round(maxEnd * 100) / 100;
    }
  }
  return estimateScriptDuration(fallbackText, pace);
}

export function sortElevenLabsVoices(voices: ElevenLabsVoiceItem[]): ElevenLabsVoiceItem[] {
  const priorityRank = (v: ElevenLabsVoiceItem): number => {
    const lowerName = v.name.toLowerCase();
    if (lowerName.includes("juan - system shapers")) return 0;
    if (lowerName.includes("pinoy broadcaster")) return 1;
    if (v.isCustom) return 2;
    return 3;
  };

  return [...voices].sort((a, b) => {
    const rankDiff = priorityRank(a) - priorityRank(b);
    if (rankDiff !== 0) return rankDiff;
    return a.name.localeCompare(b.name);
  });
}
