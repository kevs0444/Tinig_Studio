"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, X } from "lucide-react";
import {
  SAMPLE_PROJECT_TITLE,
  SAMPLE_SCRIPT,
  STYLE_PRESETS,
  VOICE_PROFILES,
  type PaceOption,
  type TargetDurationOption,
} from "@/data/scriptData";
import { DEFAULT_ELEVENLABS_VOICE_ID } from "@/lib/elevenLabs";
import { parseApiJson } from "@/lib/safeJson";
import { BASELINE_PRONUNCIATION_RULES } from "@/lib/taglishNormalizer";
import type {
  ActiveTab,
  AppliedPronunciationFix,
  AudioExportFormat,
  AudioTake,
  EditorMode,
  ElevenLabsLanguageCode,
  ElevenLabsModelId,
  ElevenLabsSubscriptionInfo,
  ElevenLabsTaglishMode,
  ElevenLabsVoiceItem,
  MultiVoiceRole,
  NarrationMode,
  PixelCortexTab,
  PronunciationCoachResponse,
  PronunciationCoachSuggestion,
  PronunciationRule,
  StudioBrand,
  TtsApiResponse,
  TtsProvider,
} from "@/types";
import {
  buildDownloadFilename,
  buildTargetDurationInstruction,
  computeBeatTimings,
  computeScriptStats,
  countWords,
  deriveTitleFromScript,
  findActiveBeatIndex,
  hasExplicitScriptTitle,
  joinBeatsToScript,
  splitScriptIntoBeats,
  type TimedBeat,
} from "@/utils/scriptUtils";
import {
  chunkScriptForSynthesis,
  getPauseMsForBreak,
  splitChunkInHalf,
  type ChunkBreakType,
} from "@/utils/ttsChunker";
import { stitchAudioChunks } from "@/utils/audioStitcher";
import {
  buildMultiVoiceSynthesisQueue,
  hasDialogueForMultiVoice,
  parseMultiVoiceScript,
} from "@/utils/multiVoiceParser";
import {
  convertAudioBlobUrlToWav,
  createAudioBlobUrl,
  extractAudioUrlPeaks,
} from "@/utils/wavUtils";
import { TopBar } from "@/components/TopBar";
import { WaveformDeck } from "@/components/WaveformDeck";
import { ScriptWorkbench } from "@/components/ScriptWorkbench";
import { VoiceConfigPanel } from "@/components/VoiceConfigPanel";
import { TakesView } from "@/components/TakesView";
import { SrtExportView } from "@/components/SrtExportView";
import { TopicsTableView } from "@/components/TopicsTableView";
import { AdminGptTrackerView } from "@/components/AdminGptTrackerView";
import { PixelCortexWorkspace } from "@/components/PixelCortexWorkspace";
import { PageInsightsView } from "@/components/PageInsightsView";

const ACTIVE_BRAND_STORAGE_KEY = "tinig_studio_active_brand_v1";
const STORAGE_KEY = "tinig_studio_state_v4";
const PREV_STORAGE_KEY = "tinig_studio_state_v3";
const LEXICON_STORAGE_KEY = "tinig_studio_pronunciation_lexicon_v1";

function readPersistedLexicon(): PronunciationRule[] {
  if (typeof window === "undefined") return BASELINE_PRONUNCIATION_RULES;
  try {
    const raw = window.localStorage.getItem(LEXICON_STORAGE_KEY);
    if (!raw) return BASELINE_PRONUNCIATION_RULES;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return BASELINE_PRONUNCIATION_RULES;
    const saved = parsed.filter(
      (r): r is PronunciationRule =>
        Boolean(r) &&
        typeof r === "object" &&
        typeof (r as PronunciationRule).written === "string" &&
        typeof (r as PronunciationRule).spoken === "string"
    );
    // Merge any newly added baseline rules not yet in the user's saved lexicon
    const existingKeys = new Set(saved.map((r) => r.written.trim().toLowerCase()));
    const newBaseline = BASELINE_PRONUNCIATION_RULES.filter(
      (b) => !existingKeys.has(b.written.trim().toLowerCase())
    );
    return [...saved, ...newBaseline];
  } catch {
    return BASELINE_PRONUNCIATION_RULES;
  }
}

interface PersistedState {
  projectTitle: string;
  scriptText: string;
  provider: TtsProvider;
  voiceId: string;
  elevenLabsVoiceId: string;
  elevenLabsModel: ElevenLabsModelId;
  elevenLabsLanguage?: ElevenLabsLanguageCode;
  elevenLabsTaglishMode: ElevenLabsTaglishMode;
  styleId: string;
  customStylePrompt: string;
  pace: PaceOption;
  targetDuration: TargetDurationOption;
  broadcastWarmth: boolean;
  autoTaglish: boolean;
  autoPronunciationCoach: boolean;
  exportFormat: AudioExportFormat;
  pronunciationNotes: string;
  narrationMode: NarrationMode;
  multiVoiceEnabled: boolean;
  multiVoiceMaleId: string;
  multiVoiceFemaleId: string;
}

const DEFAULT_STYLE = STYLE_PRESETS[0];

const DEFAULT_PERSISTED_STATE: PersistedState = {
  projectTitle: "",
  scriptText: "",
  provider: "gemini",
  voiceId: "fil-PH-Studio-Juan",
  elevenLabsVoiceId: DEFAULT_ELEVENLABS_VOICE_ID,
  elevenLabsModel: "eleven_v3",
  elevenLabsTaglishMode: "taglish",
  styleId: DEFAULT_STYLE.id,
  customStylePrompt: DEFAULT_STYLE.instruction,
  pace: "natural",
  targetDuration: "auto",
  broadcastWarmth: true,
  autoTaglish: true,
  autoPronunciationCoach: false,
  exportFormat: "mp3",
  pronunciationNotes: "",
  narrationMode: "auto",
  multiVoiceEnabled: false,
  multiVoiceMaleId: "fil-PH-Male-Kuya",
  multiVoiceFemaleId: "fil-PH-Female-Ate",
};

function readPersistedState(): PersistedState {
  if (typeof window === "undefined") return DEFAULT_PERSISTED_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const prevRaw = window.localStorage.getItem(PREV_STORAGE_KEY);
      if (prevRaw) {
        const prev = JSON.parse(prevRaw) as Partial<PersistedState>;
        return {
          ...DEFAULT_PERSISTED_STATE,
          projectTitle: typeof prev.projectTitle === "string" ? prev.projectTitle : "",
          scriptText: typeof prev.scriptText === "string" ? prev.scriptText : "",
          pace:
            prev.pace === "measured" || prev.pace === "natural" || prev.pace === "brisk"
              ? prev.pace
              : DEFAULT_PERSISTED_STATE.pace,
          exportFormat:
            prev.exportFormat === "wav" || prev.exportFormat === "mp3"
              ? prev.exportFormat
              : DEFAULT_PERSISTED_STATE.exportFormat,
          pronunciationNotes:
            typeof prev.pronunciationNotes === "string" ? prev.pronunciationNotes : "",
        };
      }
      return DEFAULT_PERSISTED_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const validProvider: TtsProvider =
      parsed.provider === "elevenlabs" ? "elevenlabs" : "gemini";
    const validVoice = VOICE_PROFILES.some((v) => v.id === parsed.voiceId)
      ? (parsed.voiceId as string)
      : DEFAULT_PERSISTED_STATE.voiceId;
    const validElModel: ElevenLabsModelId =
      parsed.elevenLabsModel === "eleven_multilingual_v2"
        ? "eleven_multilingual_v2"
        : "eleven_v3";
    const validElTaglishMode: ElevenLabsTaglishMode =
      parsed.elevenLabsTaglishMode === "taglish" ||
      parsed.elevenLabsTaglishMode === "tagalog" ||
      parsed.elevenLabsTaglishMode === "english_ph" ||
      parsed.elevenLabsTaglishMode === "auto"
        ? parsed.elevenLabsTaglishMode
        : parsed.elevenLabsLanguage === "en"
          ? "english_ph"
          : parsed.elevenLabsLanguage === "auto"
            ? "auto"
            : "taglish";
    const validStyle = STYLE_PRESETS.some((s) => s.id === parsed.styleId)
      ? (parsed.styleId as string)
      : DEFAULT_PERSISTED_STATE.styleId;
    const validPace: PaceOption =
      parsed.pace === "measured" || parsed.pace === "natural" || parsed.pace === "brisk"
        ? parsed.pace
        : DEFAULT_PERSISTED_STATE.pace;
    const validTargetDuration: TargetDurationOption =
      parsed.targetDuration === 30 ||
      parsed.targetDuration === 60 ||
      parsed.targetDuration === 90 ||
      parsed.targetDuration === 120
        ? parsed.targetDuration
        : "auto";
    const validFormat: AudioExportFormat =
      parsed.exportFormat === "wav" || parsed.exportFormat === "mp3"
        ? parsed.exportFormat
        : DEFAULT_PERSISTED_STATE.exportFormat;

    return {
      projectTitle:
        typeof parsed.projectTitle === "string"
          ? parsed.projectTitle
          : DEFAULT_PERSISTED_STATE.projectTitle,
      scriptText:
        typeof parsed.scriptText === "string"
          ? parsed.scriptText
          : DEFAULT_PERSISTED_STATE.scriptText,
      provider: validProvider,
      voiceId: validVoice,
      elevenLabsVoiceId:
        typeof parsed.elevenLabsVoiceId === "string" && parsed.elevenLabsVoiceId.trim()
          ? parsed.elevenLabsVoiceId
          : DEFAULT_PERSISTED_STATE.elevenLabsVoiceId,
      elevenLabsModel: validElModel,
      elevenLabsTaglishMode: validElTaglishMode,
      styleId: validStyle,
      customStylePrompt:
        typeof parsed.customStylePrompt === "string"
          ? parsed.customStylePrompt
          : DEFAULT_PERSISTED_STATE.customStylePrompt,
      pace: validPace,
      targetDuration: validTargetDuration,
      broadcastWarmth:
        typeof parsed.broadcastWarmth === "boolean"
          ? parsed.broadcastWarmth
          : DEFAULT_PERSISTED_STATE.broadcastWarmth,
      autoTaglish:
        typeof parsed.autoTaglish === "boolean"
          ? parsed.autoTaglish
          : DEFAULT_PERSISTED_STATE.autoTaglish,
      autoPronunciationCoach:
        typeof parsed.autoPronunciationCoach === "boolean"
          ? parsed.autoPronunciationCoach
          : DEFAULT_PERSISTED_STATE.autoPronunciationCoach,
      exportFormat: validFormat,
      pronunciationNotes:
        typeof parsed.pronunciationNotes === "string"
          ? parsed.pronunciationNotes
          : DEFAULT_PERSISTED_STATE.pronunciationNotes,
      narrationMode:
        parsed.narrationMode === "single" ||
        parsed.narrationMode === "multi" ||
        parsed.narrationMode === "auto"
          ? parsed.narrationMode
          : parsed.multiVoiceEnabled
            ? "multi"
            : "auto",
      multiVoiceEnabled: Boolean(parsed.multiVoiceEnabled),
      multiVoiceMaleId:
        typeof parsed.multiVoiceMaleId === "string" && parsed.multiVoiceMaleId.trim()
          ? parsed.multiVoiceMaleId
          : DEFAULT_PERSISTED_STATE.multiVoiceMaleId,
      multiVoiceFemaleId:
        typeof parsed.multiVoiceFemaleId === "string" && parsed.multiVoiceFemaleId.trim()
          ? parsed.multiVoiceFemaleId
          : DEFAULT_PERSISTED_STATE.multiVoiceFemaleId,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

interface TinigStudioClientProps {
  showLockButton: boolean;
}

export function TinigStudioClient({ showLockButton }: TinigStudioClientProps) {
  const router = useRouter();
  const hasHydratedRef = useRef(false);

  const [activeBrand, setActiveBrand] = useState<StudioBrand>("system_shapers");
  const [pixelCortexTab, setPixelCortexTab] = useState<PixelCortexTab>("pc_episodes");
  const [activeTab, setActiveTab] = useState<ActiveTab>("studio");

  useEffect(() => {
    try {
      const savedBrand = window.localStorage.getItem(ACTIVE_BRAND_STORAGE_KEY);
      if (savedBrand === "pixel_cortex" || savedBrand === "system_shapers") {
        setActiveBrand(savedBrand);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleSelectBrand = useCallback((brand: StudioBrand) => {
    setActiveBrand(brand);
    try {
      window.localStorage.setItem(ACTIVE_BRAND_STORAGE_KEY, brand);
    } catch {
      // ignore storage errors
    }
  }, []);
  const [editorMode, setEditorMode] = useState<EditorMode>("full");
  const [projectTitle, setProjectTitle] = useState(DEFAULT_PERSISTED_STATE.projectTitle);
  const [scriptText, setScriptText] = useState(DEFAULT_PERSISTED_STATE.scriptText);
  const [provider, setProvider] = useState<TtsProvider>(DEFAULT_PERSISTED_STATE.provider);
  const [voiceId, setVoiceId] = useState(DEFAULT_PERSISTED_STATE.voiceId);
  const [elevenLabsVoiceId, setElevenLabsVoiceId] = useState(
    DEFAULT_PERSISTED_STATE.elevenLabsVoiceId
  );
  const [elevenLabsModel, setElevenLabsModel] = useState<ElevenLabsModelId>(
    DEFAULT_PERSISTED_STATE.elevenLabsModel
  );
  const [elevenLabsTaglishMode, setElevenLabsTaglishMode] =
    useState<ElevenLabsTaglishMode>(DEFAULT_PERSISTED_STATE.elevenLabsTaglishMode);
  const [styleId, setStyleId] = useState(DEFAULT_PERSISTED_STATE.styleId);
  const [customStylePrompt, setCustomStylePrompt] = useState(
    DEFAULT_PERSISTED_STATE.customStylePrompt
  );
  const [pace, setPace] = useState<PaceOption>(DEFAULT_PERSISTED_STATE.pace);
  const [targetDuration, setTargetDuration] = useState<TargetDurationOption>(
    DEFAULT_PERSISTED_STATE.targetDuration
  );
  const [broadcastWarmth, setBroadcastWarmth] = useState<boolean>(
    DEFAULT_PERSISTED_STATE.broadcastWarmth
  );
  const [autoTaglish, setAutoTaglish] = useState<boolean>(
    DEFAULT_PERSISTED_STATE.autoTaglish
  );
  const [autoPronunciationCoach, setAutoPronunciationCoach] = useState<boolean>(
    DEFAULT_PERSISTED_STATE.autoPronunciationCoach
  );
  const [pronunciationRules, setPronunciationRules] = useState<PronunciationRule[]>(
    BASELINE_PRONUNCIATION_RULES
  );
  const [isScanningPronunciation, setIsScanningPronunciation] = useState(false);
  const [coachSuggestions, setCoachSuggestions] = useState<PronunciationCoachSuggestion[]>(
    []
  );
  const [coachGuidance, setCoachGuidance] = useState("");
  const [lastAppliedFixes, setLastAppliedFixes] = useState<AppliedPronunciationFix[]>([]);
  const [exportFormat, setExportFormat] = useState<AudioExportFormat>(
    DEFAULT_PERSISTED_STATE.exportFormat
  );
  const [pronunciationNotes, setPronunciationNotes] = useState(
    DEFAULT_PERSISTED_STATE.pronunciationNotes
  );
  const [narrationMode, setNarrationMode] = useState<NarrationMode>(
    DEFAULT_PERSISTED_STATE.narrationMode
  );
  const [multiVoiceEnabled, setMultiVoiceEnabled] = useState<boolean>(
    DEFAULT_PERSISTED_STATE.multiVoiceEnabled
  );
  const [multiVoiceMaleId, setMultiVoiceMaleId] = useState<string>(
    DEFAULT_PERSISTED_STATE.multiVoiceMaleId
  );
  const [multiVoiceFemaleId, setMultiVoiceFemaleId] = useState<string>(
    DEFAULT_PERSISTED_STATE.multiVoiceFemaleId
  );
  const [multiVoiceOverrides, setMultiVoiceOverrides] = useState<
    Record<number, MultiVoiceRole>
  >({});

  // ElevenLabs catalog + quota state
  const [elevenLabsConfigured, setElevenLabsConfigured] = useState<boolean | null>(null);
  const [elevenLabsLoading, setElevenLabsLoading] = useState(false);
  const [elevenLabsError, setElevenLabsError] = useState<string | null>(null);
  const [elevenLabsVoices, setElevenLabsVoices] = useState<ElevenLabsVoiceItem[]>([]);
  const [elevenLabsSubscription, setElevenLabsSubscription] =
    useState<ElevenLabsSubscriptionInfo | null>(null);

  const [takes, setTakes] = useState<AudioTake[]>([]);
  const [activeTakeId, setActiveTakeId] = useState<string | null>(null);
  const [isGeneratingFull, setIsGeneratingFull] = useState(false);
  const [auditioningBeatIndex, setAuditioningBeatIndex] = useState<number | null>(null);
  const [convertingTakeId, setConvertingTakeId] = useState<string | null>(null);
  const [generatingLabel, setGeneratingLabel] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Audio playback state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isMuted, setIsMuted] = useState(false);

  const activeTake = useMemo(
    () => takes.find((t) => t.id === activeTakeId) ?? null,
    [takes, activeTakeId]
  );

  const activeElevenLabsVoice = useMemo(
    () => elevenLabsVoices.find((v) => v.id === elevenLabsVoiceId) ?? elevenLabsVoices[0],
    [elevenLabsVoices, elevenLabsVoiceId]
  );

  const activeVoiceLabel =
    provider === "elevenlabs"
      ? activeElevenLabsVoice?.name || elevenLabsVoiceId
      : voiceId;

  const loadElevenLabsVoices = useCallback(async () => {
    setElevenLabsLoading(true);
    setElevenLabsError(null);
    try {
      const response = await fetch("/api/elevenlabs/voices", { cache: "no-store" });
      if (response.status === 401) {
        router.refresh();
        return;
      }
      const { data, fallbackError } = await parseApiJson<{
        configured?: boolean;
        voices?: ElevenLabsVoiceItem[];
        subscription?: ElevenLabsSubscriptionInfo | null;
        error?: string;
      }>(response, "loading ElevenLabs voices");
      if (!data) {
        setElevenLabsError(fallbackError || "Unable to reach ElevenLabs API right now.");
        return;
      }
      setElevenLabsConfigured(Boolean(data.configured));
      if (data.error) {
        setElevenLabsError(data.error);
      }
      const voices = Array.isArray(data.voices) ? data.voices : [];
      setElevenLabsVoices(voices);
      setElevenLabsSubscription(data.subscription ?? null);
      if (voices.length > 0) {
        setElevenLabsVoiceId((current) =>
          voices.some((v) => v.id === current) ? current : voices[0].id
        );
      }
    } catch {
      setElevenLabsError("Unable to reach ElevenLabs API right now.");
    } finally {
      setElevenLabsLoading(false);
    }
  }, [router]);

  // Hydration-safe localStorage restore + ElevenLabs catalog load on client mount
  useEffect(() => {
    const saved = readPersistedState();
    setProjectTitle(saved.projectTitle);
    setScriptText(saved.scriptText);
    setProvider(saved.provider);
    setVoiceId(saved.voiceId);
    setElevenLabsVoiceId(saved.elevenLabsVoiceId);
    setElevenLabsModel(saved.elevenLabsModel);
    setElevenLabsTaglishMode(saved.elevenLabsTaglishMode);
    setStyleId(saved.styleId);
    setCustomStylePrompt(saved.customStylePrompt);
    setPace(saved.pace);
    setTargetDuration(saved.targetDuration);
    setBroadcastWarmth(saved.broadcastWarmth);
    setAutoTaglish(saved.autoTaglish);
    setAutoPronunciationCoach(saved.autoPronunciationCoach);
    setPronunciationRules(readPersistedLexicon());
    setExportFormat(saved.exportFormat);
    setPronunciationNotes(saved.pronunciationNotes);
    setNarrationMode(saved.narrationMode);
    setMultiVoiceEnabled(saved.multiVoiceEnabled);
    setMultiVoiceMaleId(saved.multiVoiceMaleId);
    setMultiVoiceFemaleId(saved.multiVoiceFemaleId);
    hasHydratedRef.current = true;
    void loadElevenLabsVoices();
  }, [loadElevenLabsVoices]);

  // Persist user script and voice configuration locally after hydration
  useEffect(() => {
    if (!hasHydratedRef.current) return;
    try {
      const payload: PersistedState = {
        projectTitle,
        scriptText,
        provider,
        voiceId,
        elevenLabsVoiceId,
        elevenLabsModel,
        elevenLabsTaglishMode,
        styleId,
        customStylePrompt,
        pace,
        targetDuration,
        broadcastWarmth,
        autoTaglish,
        autoPronunciationCoach,
        exportFormat,
        pronunciationNotes,
        narrationMode,
        multiVoiceEnabled,
        multiVoiceMaleId,
        multiVoiceFemaleId,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      window.localStorage.setItem(
        LEXICON_STORAGE_KEY,
        JSON.stringify(pronunciationRules)
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [
    projectTitle,
    scriptText,
    provider,
    voiceId,
    elevenLabsVoiceId,
    elevenLabsModel,
    elevenLabsTaglishMode,
    styleId,
    customStylePrompt,
    pace,
    targetDuration,
    broadcastWarmth,
    autoTaglish,
    autoPronunciationCoach,
    pronunciationRules,
    exportFormat,
    pronunciationNotes,
    narrationMode,
    multiVoiceEnabled,
    multiVoiceMaleId,
    multiVoiceFemaleId,
  ]);

  // Revoke object URLs on unmount
  const takesRef = useRef<AudioTake[]>(takes);
  takesRef.current = takes;
  useEffect(() => {
    return () => {
      for (const take of takesRef.current) {
        URL.revokeObjectURL(take.mp3Url);
        if (take.wavUrl && take.wavUrl !== take.mp3Url) {
          URL.revokeObjectURL(take.wavUrl);
        }
      }
    };
  }, []);

  // Sync audio element source when activeTake changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!activeTake) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      setIsPlaying(false);
      setCurrentTime(0);
      setDuration(0);
      return;
    }

    if (audio.src !== activeTake.audioUrl) {
      audio.src = activeTake.audioUrl;
      audio.playbackRate = playbackRate;
      audio.muted = isMuted;
      setCurrentTime(0);
      setDuration(activeTake.durationSeconds);
    }
  }, [activeTake, playbackRate, isMuted]);

  // Sync playbackRate & mute changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
    audio.muted = isMuted;
  }, [playbackRate, isMuted]);

  const stats = useMemo(() => computeScriptStats(scriptText, pace), [scriptText, pace]);
  const rawBeats = useMemo(() => splitScriptIntoBeats(scriptText), [scriptText]);

  const fullAudioTake = useMemo(
    () =>
      activeTake?.scope === "full"
        ? activeTake
        : takes.find((t) => t.scope === "full") ?? null,
    [activeTake, takes]
  );

  const timingBaseDuration = fullAudioTake?.durationSeconds || stats.estimatedSeconds;
  const timedBeats = useMemo(
    () => computeBeatTimings(rawBeats, timingBaseDuration),
    [rawBeats, timingBaseDuration]
  );

  const isFullTakeActive = activeTake?.scope === "full";
  const activeBeatIndex = useMemo(() => {
    if (!isFullTakeActive || (!isPlaying && currentTime === 0)) return -1;
    return findActiveBeatIndex(timedBeats, currentTime);
  }, [isFullTakeActive, isPlaying, currentTime, timedBeats]);

  const handleScriptTextChange = useCallback(
    (nextText: string, options?: { suggestTitleIfEmpty?: boolean }) => {
      setScriptText((prevText) => {
        const nextDerived = deriveTitleFromScript(nextText);
        if (nextDerived) {
          const prevDerived = deriveTitleFromScript(prevText);
          const explicitHeading = hasExplicitScriptTitle(nextText);
          const isPasteOrImport = Boolean(options?.suggestTitleIfEmpty);

          setProjectTitle((prevTitle) => {
            const trimmedPrev = prevTitle.trim();
            const wasAutoTitle =
              !trimmedPrev ||
              trimmedPrev === prevDerived ||
              trimmedPrev === SAMPLE_PROJECT_TITLE;

            if (wasAutoTitle) {
              return nextDerived;
            }
            if (explicitHeading && nextDerived !== prevDerived) {
              return nextDerived;
            }
            if (isPasteOrImport && nextDerived !== prevDerived) {
              return nextDerived;
            }
            return prevTitle;
          });
        }
        return nextText;
      });
    },
    []
  );

  const handleSelectVoice = (nextVoiceId: string) => {
    setVoiceId(nextVoiceId);
    const profile = VOICE_PROFILES.find((v) => v.id === nextVoiceId);
    if (profile && typeof profile.defaultBroadcastWarmth === "boolean") {
      setBroadcastWarmth(profile.defaultBroadcastWarmth);
    }
  };

  const handleSelectStyle = (nextStyleId: string) => {
    setStyleId(nextStyleId);
    const preset = STYLE_PRESETS.find((p) => p.id === nextStyleId);
    if (preset) {
      setCustomStylePrompt(preset.instruction);
    }
  };

  const playTakeImmediately = useCallback(
    (url: string, durationSec: number) => {
      const audio = audioRef.current;
      if (!audio) return;
      audio.src = url;
      audio.currentTime = 0;
      audio.playbackRate = playbackRate;
      audio.muted = isMuted;
      setCurrentTime(0);
      setDuration(durationSec);
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false);
        });
    },
    [playbackRate, isMuted]
  );

  const handleAddPronunciationRule = useCallback(
    (written: string, spoken: string, note?: string) => {
      const cleanWritten = written.trim();
      const cleanSpoken = spoken.trim();
      if (!cleanWritten || !cleanSpoken) return;
      setPronunciationRules((prev) => {
        const key = cleanWritten.toLowerCase();
        const existing = prev.find((r) => r.written.toLowerCase() === key);
        if (existing) {
          return prev.map((r) =>
            r.written.toLowerCase() === key
              ? { ...r, spoken: cleanSpoken, note: note || r.note, enabled: true }
              : r
          );
        }
        return [
          {
            id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            written: cleanWritten,
            spoken: cleanSpoken,
            note,
            category: "custom",
            tagalogOnly: false,
            enabled: true,
          },
          ...prev,
        ];
      });
    },
    []
  );

  const handleTogglePronunciationRule = useCallback((id: string) => {
    setPronunciationRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    );
  }, []);

  const handleDeletePronunciationRule = useCallback((id: string) => {
    setPronunciationRules((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleScanPronunciation = useCallback(async () => {
    const trimmed = scriptText.trim();
    if (!trimmed) return;
    setIsScanningPronunciation(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/pronunciation-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: trimmed }),
      });
      if (res.status === 401) {
        router.refresh();
        return;
      }
      const { data, fallbackError } = await parseApiJson<PronunciationCoachResponse>(
        res,
        "pronunciation scan"
      );
      if (!data) {
        setErrorMessage(fallbackError || "Could not scan pronunciation right now.");
        return;
      }
      setCoachSuggestions(Array.isArray(data.suggestions) ? data.suggestions : []);
      setCoachGuidance(typeof data.geminiStyleGuidance === "string" ? data.geminiStyleGuidance : "");
      if (data.error) {
        setErrorMessage(data.error);
      }
    } catch {
      setErrorMessage("Could not scan pronunciation right now.");
    } finally {
      setIsScanningPronunciation(false);
    }
  }, [scriptText, router]);

  const synthesizeText = useCallback(
    async (options: {
      text: string;
      scope: "full" | "beat";
      beatIndex?: number;
      label: string;
    }) => {
      const trimmed = options.text.trim();
      if (!trimmed) {
        setErrorMessage(
          "Script text cannot be empty. Enter at least one sentence to generate voice."
        );
        return;
      }

      setErrorMessage(null);
      setGeneratingLabel(options.label);
      if (options.scope === "full") {
        setIsGeneratingFull(true);
      } else if (typeof options.beatIndex === "number") {
        setAuditioningBeatIndex(options.beatIndex);
      }

      try {
        const requestVoiceId = provider === "elevenlabs" ? elevenLabsVoiceId : voiceId;
        const requestVoiceLabel =
          provider === "elevenlabs"
            ? activeElevenLabsVoice?.name || elevenLabsVoiceId
            : voiceId;

        const useMultiVoice =
          options.scope === "full" &&
          (narrationMode === "multi" || narrationMode === "auto");
        const dramaQueue = useMultiVoice
          ? buildMultiVoiceSynthesisQueue(
              parseMultiVoiceScript(trimmed, multiVoiceOverrides)
            )
          : [];
        const hasMultipleCastRoles =
          useMultiVoice && dramaQueue.some((seg) => seg.role !== "narrator");

        type QueueItem = {
          text: string;
          breakAfter: ChunkBreakType;
          pauseAfterMsOverride?: number;
          role: MultiVoiceRole;
          cue?: string;
          splitDepth: number;
          retried: boolean;
        };

        const baseChunks: QueueItem[] = hasMultipleCastRoles
          ? dramaQueue.map((seg) => ({
              text: seg.text,
              breakAfter: "none",
              pauseAfterMsOverride: seg.pauseAfterMs,
              role: seg.role,
              cue: seg.cue,
              splitDepth: 0,
              retried: false,
            }))
          : chunkScriptForSynthesis(trimmed).map((chunk) => ({
              ...chunk,
              role: "narrator",
              splitDepth: 0,
              retried: false,
            }));

        const isMultiChunkInitial = baseChunks.length > 1;
        const makeFreshQueue = (): QueueItem[] =>
          baseChunks.map((chunk) => ({ ...chunk }));
        let chunkQueue: QueueItem[] = makeFreshQueue();

        // For multi-chunk full takes, keep consistent WPM pacing across chunks via style instruction
        const effectiveStyle =
          options.scope === "full" && targetDuration !== "auto" && isMultiChunkInitial
            ? [customStylePrompt.trim(), buildTargetDurationInstruction(targetDuration, countWords(trimmed))]
                .filter(Boolean)
                .join(" ")
            : customStylePrompt;

        const resolveVoiceForRole = (role: MultiVoiceRole, targetProvider: TtsProvider) => {
          if (targetProvider === "elevenlabs") {
            const pickedId =
              role === "female"
                ? elevenLabsVoices.some((v) => v.id === multiVoiceFemaleId)
                  ? multiVoiceFemaleId
                  : elevenLabsVoiceId
                : role === "male"
                  ? elevenLabsVoices.some((v) => v.id === multiVoiceMaleId)
                    ? multiVoiceMaleId
                    : elevenLabsVoiceId
                  : elevenLabsVoiceId;
            const label =
              elevenLabsVoices.find((v) => v.id === pickedId)?.name || pickedId;
            return { voiceId: pickedId, voiceLabel: label };
          }
          const pickedGeminiId =
            role === "female"
              ? VOICE_PROFILES.some((v) => v.id === multiVoiceFemaleId)
                ? multiVoiceFemaleId
                : "fil-PH-Female-Ate"
              : role === "male"
                ? VOICE_PROFILES.some((v) => v.id === multiVoiceMaleId)
                  ? multiVoiceMaleId
                  : "fil-PH-Male-Kuya"
                : voiceId;
          return { voiceId: pickedGeminiId, voiceLabel: pickedGeminiId };
        };

        let lockedProvider: TtsProvider = provider;
        let lockedModel: string | null = null;
        const excludedModels = new Set<string>();
        const takeSwitchedFrom: string[] = [];

        const callTtsApi = async (
          chunkItem: QueueItem,
          allowServerTargetDuration: boolean
        ): Promise<
          | { ok: true; data: TtsApiResponse }
          | {
              ok: false;
              status: number;
              message: string;
              isTimeout: boolean;
              failedModel?: string;
              failureCode?: "rate_limit" | "timeout" | "unavailable";
            }
        > => {
          const controller = new AbortController();
          const timer = window.setTimeout(() => controller.abort(), 65_000);
          const roleVoice = resolveVoiceForRole(chunkItem.role, lockedProvider);
          const chunkStyle =
            chunkItem.role === "narrator"
              ? effectiveStyle
              : [chunkItem.cue || "", chunkItem.role === "female" ? "Distinct Filipino female character voice." : "Distinct Filipino male character voice."]
                  .filter(Boolean)
                  .join(" ");
          try {
            const response = await fetch("/api/tts", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              signal: controller.signal,
              body: JSON.stringify({
                provider: lockedProvider,
                text: chunkItem.text,
                voiceId: roleVoice.voiceId,
                voiceLabel: roleVoice.voiceLabel,
                style: chunkStyle,
                pace,
                targetDurationSeconds:
                  allowServerTargetDuration &&
                  options.scope === "full" &&
                  targetDuration !== "auto"
                    ? targetDuration
                    : undefined,
                broadcastWarmth,
                autoTaglish,
                autoPronunciationCoach,
                customPronunciationRules: pronunciationRules.filter((r) => r.enabled),
                pronunciationNotes,
                elevenLabsModel,
                fallbackElevenLabsVoiceId: elevenLabsVoiceId,
                taglishMode: elevenLabsTaglishMode,
                preferredModel: lockedProvider === "gemini" ? lockedModel ?? undefined : undefined,
                excludeModels:
                  lockedProvider === "gemini" && excludedModels.size > 0
                    ? Array.from(excludedModels)
                    : undefined,
                strictModel: lockedProvider === "gemini" && Boolean(lockedModel),
              }),
            });

            if (response.status === 401) {
              const { data: errPayload, fallbackError } = await parseApiJson<{
                error?: string;
              }>(response, "authorization");
              if (errPayload?.error?.includes("Studio is locked")) {
                router.refresh();
              }
              throw new Error(errPayload?.error || fallbackError || "Authorization failed.");
            }

            const { data, fallbackError } = await parseApiJson<TtsApiResponse>(
              response,
              "voice synthesis"
            );
            if (!data || !response.ok || !data.audioBase64) {
              const message =
                data?.error || fallbackError || "Unable to synthesize speech right now.";
              const lower = message.toLowerCase();
              const isTimeout =
                response.status === 504 ||
                data?.failureCode === "timeout" ||
                lower.includes("timed out") ||
                lower.includes("timeout");
              return {
                ok: false,
                status: response.status,
                message,
                isTimeout,
                failedModel: data?.failedModel,
                failureCode: data?.failureCode,
              };
            }
            return { ok: true, data };
          } catch (fetchErr: unknown) {
            if (fetchErr instanceof Error && fetchErr.message.includes("locked")) {
              throw fetchErr;
            }
            const errName = (fetchErr as { name?: string })?.name;
            if (errName === "AbortError" || errName === "TimeoutError") {
              return {
                ok: false,
                status: 504,
                message: "Voice synthesis request timed out.",
                isTimeout: true,
              };
            }
            throw fetchErr;
          } finally {
            window.clearTimeout(timer);
          }
        };

        let completedChunks: Array<{ data: TtsApiResponse; pauseAfterMs: number }> = [];
        let allAppliedFixes: AppliedPronunciationFix[] = [];
        let seenFixKeys = new Set<string>();
        const fallbackNotices: string[] = [];
        let lastCoachGuidance = "";
        let totalPlanned = chunkQueue.length;

        const restartTakeWithoutModel = (modelToExclude: string, reasonLabel: string) => {
          excludedModels.add(modelToExclude);
          const tag = `${modelToExclude} (${reasonLabel})`;
          if (!takeSwitchedFrom.includes(tag)) {
            takeSwitchedFrom.push(tag);
          }
          completedChunks = [];
          allAppliedFixes = [];
          seenFixKeys = new Set<string>();
          lastCoachGuidance = "";
          lockedModel = null;
          lockedProvider = provider;
          chunkQueue = makeFreshQueue();
          totalPlanned = chunkQueue.length;
        };

        while (chunkQueue.length > 0) {
          // Small pacing gap between consecutive chunks reduces burst 429 rate limits.
          if (completedChunks.length > 0) {
            await new Promise((resolve) => window.setTimeout(resolve, 500));
          }

          const item = chunkQueue.shift()!;
          const partNum = completedChunks.length + 1;
          const totalDisplay = Math.max(totalPlanned, completedChunks.length + 1 + chunkQueue.length);
          totalPlanned = totalDisplay;

          if (totalDisplay > 1) {
            const roleTag =
              hasMultipleCastRoles
                ? item.role === "female"
                  ? " (Female)"
                  : item.role === "male"
                    ? " (Male)"
                    : " (Narrator)"
                : "";
            const modelTag = lockedModel ? ` [${lockedModel}]` : "";
            setGeneratingLabel(
              `${options.label} — part ${partNum} of ${totalDisplay}${roleTag}${modelTag}...`
            );
          } else {
            setGeneratingLabel(options.label);
          }

          const result = await callTtsApi(item, !isMultiChunkInitial && item.splitDepth === 0);

          if (!result.ok) {
            // If our locked Gemini model hit a rate limit or became unavailable mid-take,
            // switch the ENTIRE take to the next model so tone/timbre stay 100% consistent.
            if (
              lockedProvider === "gemini" &&
              lockedModel &&
              (result.status === 429 ||
                result.failureCode === "rate_limit" ||
                result.failureCode === "unavailable")
            ) {
              const failed = result.failedModel || lockedModel;
              const reasonLabel =
                result.failureCode === "unavailable" ? "unavailable" : "rate limit";
              setGeneratingLabel(
                `${failed} hit ${reasonLabel} — switching full take to next model for consistent voice...`
              );
              restartTakeWithoutModel(failed, reasonLabel);
              continue;
            }

            // Self-heal timeouts by splitting the slow chunk in half (keeping the SAME locked model)
            if (result.isTimeout && item.splitDepth < 2) {
              const halves = splitChunkInHalf(item.text);
              if (halves) {
                setGeneratingLabel(
                  `Splitting slow segment into smaller parts (${partNum} of ${totalDisplay + 1})...`
                );
                chunkQueue.unshift(
                  {
                    text: halves[0],
                    breakAfter: "sentence",
                    pauseAfterMsOverride: 110,
                    role: item.role,
                    cue: item.cue,
                    splitDepth: item.splitDepth + 1,
                    retried: false,
                  },
                  {
                    text: halves[1],
                    breakAfter: item.breakAfter,
                    pauseAfterMsOverride: item.pauseAfterMsOverride,
                    role: item.role,
                    cue: item.cue,
                    splitDepth: item.splitDepth + 1,
                    retried: false,
                  }
                );
                totalPlanned = completedChunks.length + chunkQueue.length;
                continue;
              }
            }

            // Persistent timeout on a locked model even after splitting -> restart whole take on next model
            if (lockedProvider === "gemini" && lockedModel && result.isTimeout) {
              const failed = result.failedModel || lockedModel;
              setGeneratingLabel(
                `${failed} timed out — switching full take to next model for consistent voice...`
              );
              restartTakeWithoutModel(failed, "timeout");
              continue;
            }

            // One automatic retry on transient timeout / 5xx errors
            if (!item.retried && (result.isTimeout || result.status >= 500)) {
              setGeneratingLabel(`Retrying part ${partNum} of ${totalDisplay}...`);
              await new Promise((resolve) => window.setTimeout(resolve, 1000));
              chunkQueue.unshift({ ...item, retried: true });
              continue;
            }

            throw new Error(result.message);
          }

          const { data } = result;
          // Lock the winning provider & model from chunk 1 so every subsequent chunk uses the exact same tone
          if (Array.isArray(data.skippedModels)) {
            for (const skipped of data.skippedModels) {
              excludedModels.add(skipped);
            }
          }
          if (!lockedModel) {
            lockedProvider = data.provider === "elevenlabs" ? "elevenlabs" : "gemini";
            lockedModel = lockedProvider === "gemini" ? data.modelUsed || null : null;
          }

          completedChunks.push({
            data,
            pauseAfterMs:
              typeof item.pauseAfterMsOverride === "number"
                ? item.pauseAfterMsOverride
                : getPauseMsForBreak(item.breakAfter),
          });

          if (Array.isArray(data.appliedPronunciationFixes)) {
            for (const fix of data.appliedPronunciationFixes) {
              const key = `${fix.written.toLowerCase()}->${fix.spoken.toLowerCase()}`;
              if (!seenFixKeys.has(key)) {
                seenFixKeys.add(key);
                allAppliedFixes.push(fix);
              }
            }
          }
          if (data.pronunciationCoachGuidance) {
            lastCoachGuidance = data.pronunciationCoachGuidance;
          }
          if (data.fallbackNotice && !fallbackNotices.includes(data.fallbackNotice)) {
            fallbackNotices.push(data.fallbackNotice);
          }
        }

        if (completedChunks.length === 0) {
          throw new Error("Unable to synthesize speech right now.");
        }

        setLastAppliedFixes(allAppliedFixes);
        if (lastCoachGuidance) {
          setCoachGuidance(lastCoachGuidance);
        }
        const finalModelLabel =
          completedChunks[0].data.provider === "elevenlabs"
            ? "ElevenLabs"
            : completedChunks[0].data.modelUsed || lockedModel || "fallback model";
        if (takeSwitchedFrom.length > 0) {
          setErrorMessage(
            `Switched full take from ${takeSwitchedFrom.join(", ")} to ${finalModelLabel} for a consistent voice.`
          );
        } else if (fallbackNotices.length > 0) {
          setErrorMessage(fallbackNotices[0]);
        }

        const primaryData = completedChunks[0].data;
        let mp3Url: string;
        let wavUrl: string | null = null;
        let peaks: number[] | null = null;
        let resolvedDuration = primaryData.durationSeconds;
        let resolvedSampleRate =
          primaryData.sampleRate || (primaryData.provider === "elevenlabs" ? 44100 : 24000);
        let resolvedBitrate = primaryData.bitrateKbps || 128;
        let resolvedByteLength = primaryData.byteLength;
        let resolvedWavByteLength =
          primaryData.wavByteLength ||
          Math.max(
            primaryData.byteLength,
            Math.round(resolvedDuration * resolvedSampleRate * 2)
          );

        if (completedChunks.length === 1) {
          mp3Url = createAudioBlobUrl(primaryData.audioBase64, "audio/mpeg");
          wavUrl = primaryData.wavBase64
            ? createAudioBlobUrl(primaryData.wavBase64, "audio/wav")
            : null;
          peaks =
            Array.isArray(primaryData.peaks) && primaryData.peaks.length > 0
              ? primaryData.peaks
              : null;

          if (!peaks) {
            try {
              const decoded = await extractAudioUrlPeaks(mp3Url, 92);
              peaks = decoded.peaks;
              if (decoded.durationSeconds > 0) {
                resolvedDuration = Math.round(decoded.durationSeconds * 100) / 100;
              }
            } catch {
              peaks = Array.from({ length: 92 }, () => 0.28);
            }
          }
        } else {
          setGeneratingLabel(`Combining ${completedChunks.length} parts seamlessly...`);
          const stitched = await stitchAudioChunks(
            completedChunks.map((c) => ({
              audioBase64: c.data.audioBase64,
              mimeType: c.data.mimeType || "audio/mpeg",
              pauseAfterMs: c.pauseAfterMs,
            }))
          );
          mp3Url = stitched.mp3Url;
          wavUrl = stitched.wavUrl;
          peaks = stitched.peaks;
          resolvedDuration = stitched.durationSeconds;
          resolvedSampleRate = stitched.sampleRate;
          resolvedBitrate = stitched.bitrateKbps;
          resolvedByteLength = stitched.byteLength;
          resolvedWavByteLength = stitched.wavByteLength;
        }

        const resolvedProvider: TtsProvider = completedChunks.some(
          (c) => c.data.provider === "elevenlabs"
        )
          ? "elevenlabs"
          : "gemini";
        const stylePreset = STYLE_PRESETS.find((s) => s.id === styleId);

        const newTake: AudioTake = {
          id: `take-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label: options.label,
          scope: options.scope,
          beatIndex: options.beatIndex,
          provider: resolvedProvider,
          voiceId: hasMultipleCastRoles ? "multi-voice-cast" : primaryData.voiceId || requestVoiceId,
          voiceLabel: hasMultipleCastRoles
            ? "Multi-Voice Cast"
            : primaryData.voiceLabel || requestVoiceLabel,
          styleLabel:
            hasMultipleCastRoles
              ? `Drama Cast · ${completedChunks.length} parts`
              : resolvedProvider === "elevenlabs"
                ? `${elevenLabsModel === "eleven_v3" ? "v3" : "v2"} · ${elevenLabsTaglishMode}`
                : stylePreset?.label || "Custom",
          pace,
          audioUrl: mp3Url,
          mp3Url,
          wavUrl,
          durationSeconds: resolvedDuration,
          sampleRate: resolvedSampleRate,
          bitrateKbps: resolvedBitrate,
          mp3ByteLength: resolvedByteLength,
          wavByteLength: resolvedWavByteLength,
          peaks,
          createdAt: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
          textSnapshot: trimmed,
        };

        setTakes((prev) => [newTake, ...prev]);
        setActiveTakeId(newTake.id);
        playTakeImmediately(newTake.audioUrl, newTake.durationSeconds);

        if (resolvedProvider === "elevenlabs") {
          void loadElevenLabsVoices();
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Voice synthesis failed. Please try again.";
        setErrorMessage(message);
      } finally {
        setIsGeneratingFull(false);
        setAuditioningBeatIndex(null);
        setGeneratingLabel("");
      }
    },
    [
      provider,
      voiceId,
      elevenLabsVoiceId,
      activeElevenLabsVoice,
      elevenLabsModel,
      elevenLabsTaglishMode,
      customStylePrompt,
      pace,
      targetDuration,
      broadcastWarmth,
      autoTaglish,
      autoPronunciationCoach,
      pronunciationRules,
      pronunciationNotes,
      narrationMode,
      multiVoiceEnabled,
      multiVoiceMaleId,
      multiVoiceFemaleId,
      multiVoiceOverrides,
      elevenLabsVoices,
      styleId,
      playTakeImmediately,
      loadElevenLabsVoices,
      router,
    ]
  );

  const handleGenerateFull = () => {
    if (activeTab === "takes" || activeTab === "srt" || activeTab === "admin") {
      setActiveTab("studio");
    }
    const cleanTitle = projectTitle.trim() || "Full Narration";
    void synthesizeText({
      text: scriptText,
      scope: "full",
      label: `${cleanTitle} — Full Take`,
    });
  };

  const handleAuditionBeat = (beat: TimedBeat) => {
    void synthesizeText({
      text: beat.text,
      scope: "beat",
      beatIndex: beat.index - 1,
      label: `Beat ${String(beat.index).padStart(2, "0")} Audition`,
    });
  };

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio || !activeTake) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  };

  const handleSeek = (timeSeconds: number) => {
    const audio = audioRef.current;
    if (!audio || !activeTake) return;
    const maxDur = duration || activeTake.durationSeconds;
    const clamped = Math.max(0, Math.min(maxDur, timeSeconds));
    audio.currentTime = clamped;
    setCurrentTime(clamped);
  };

  const handleSkip = (deltaSeconds: number) => {
    handleSeek(currentTime + deltaSeconds);
  };

  const handleSeekToBeat = (beat: TimedBeat) => {
    if (!isFullTakeActive && fullAudioTake) {
      setActiveTakeId(fullAudioTake.id);
      const audio = audioRef.current;
      if (audio) {
        audio.src = fullAudioTake.audioUrl;
        audio.currentTime = beat.startSeconds;
        setCurrentTime(beat.startSeconds);
        audio
          .play()
          .then(() => setIsPlaying(true))
          .catch(() => setIsPlaying(false));
      }
      return;
    }
    handleSeek(beat.startSeconds);
  };

  const handleSelectAndPlayTake = (take: AudioTake) => {
    if (take.id === activeTakeId) {
      handleTogglePlay();
      return;
    }
    setActiveTakeId(take.id);
    playTakeImmediately(take.audioUrl, take.durationSeconds);
  };

  const handleDeleteTake = (takeId: string) => {
    setTakes((prev) => {
      const target = prev.find((t) => t.id === takeId);
      if (target) {
        URL.revokeObjectURL(target.mp3Url);
        if (target.wavUrl && target.wavUrl !== target.mp3Url) {
          URL.revokeObjectURL(target.wavUrl);
        }
      }
      const next = prev.filter((t) => t.id !== takeId);
      if (activeTakeId === takeId) {
        setActiveTakeId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const triggerDownload = (href: string, filename: string) => {
    const link = document.createElement("a");
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleDownloadTake = async (
    take: AudioTake,
    format: AudioExportFormat = exportFormat
  ) => {
    const filename = buildDownloadFilename(
      take.scope === "beat"
        ? `${projectTitle}-beat-${(take.beatIndex ?? 0) + 1}`
        : projectTitle,
      take.voiceLabel || take.voiceId,
      format
    );

    if (format === "mp3") {
      triggerDownload(take.mp3Url, filename);
      return;
    }

    if (take.wavUrl) {
      triggerDownload(take.wavUrl, filename);
      return;
    }

    try {
      setConvertingTakeId(take.id);
      const { wavUrl, byteLength } = await convertAudioBlobUrlToWav(take.mp3Url);
      setTakes((prev) =>
        prev.map((item) =>
          item.id === take.id ? { ...item, wavUrl, wavByteLength: byteLength } : item
        )
      );
      triggerDownload(wavUrl, filename);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Unable to convert audio to WAV in this browser."
      );
    } finally {
      setConvertingTakeId(null);
    }
  };

  const handleDownloadSrt = (srtContent: string) => {
    const blob = new Blob([srtContent], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    triggerDownload(url, buildDownloadFilename(projectTitle, activeVoiceLabel, "srt"));
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleUpdateBeatText = (index: number, newText: string) => {
    const updated = rawBeats.map((b, i) => (i === index ? { ...b, text: newText } : b));
    setScriptText(joinBeatsToScript(updated));
  };

  const handleAddBeat = () => {
    const trimmed = scriptText.trim();
    setScriptText(
      trimmed ? `${trimmed}\n\nBagong linya ng kuwento.` : "Bagong linya ng kuwento."
    );
  };

  const handleRemoveBeat = (index: number) => {
    const next = rawBeats.filter((_, i) => i !== index);
    setScriptText(joinBeatsToScript(next));
  };

  const handleClearScript = () => {
    setScriptText("");
    setProjectTitle("");
    setMultiVoiceOverrides({});
    setErrorMessage(null);
  };

  const handleLoadSample = () => {
    setProjectTitle(SAMPLE_PROJECT_TITLE);
    setScriptText(SAMPLE_SCRIPT);
    setErrorMessage(null);
  };

  const handleLockStudio = async () => {
    await fetch("/api/auth", { method: "DELETE" }).catch(() => {});
    router.refresh();
  };

  const isSynthesizingAny = isGeneratingFull || auditioningBeatIndex !== null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#171715] lg:flex-row dark:bg-[#111110] dark:text-[#F5F4EF]">
      <TopBar
        activeBrand={activeBrand}
        onSelectBrand={handleSelectBrand}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pixelCortexTab={pixelCortexTab}
        onSelectPixelCortexTab={setPixelCortexTab}
        takesCount={takes.length}
        isGenerating={isSynthesizingAny}
        onGenerateFull={handleGenerateFull}
        showLockButton={showLockButton}
        onLockStudio={handleLockStudio}
      />

      {/* Shared HTMLAudioElement for reliable playback */}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        className="hidden"
      />

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-[1380px]">
        {/* Error Feedback Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="mb-6 flex items-start justify-between gap-3 rounded-lg border border-[#F2C6BE] bg-[#FEF4F2] px-4 py-3 text-sm text-[#991B1B] dark:border-[#5C2B22] dark:bg-[#2A1612] dark:text-[#FCA5A5]"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0 text-[#DC2626] dark:text-[#F87171]"
                aria-hidden="true"
              />
              <span>{errorMessage}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              aria-label="Dismiss error"
              className="rounded p-1 text-[#991B1B] hover:bg-[#FDE6E2] dark:text-[#FCA5A5] dark:hover:bg-[#3A1E18]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {activeBrand === "pixel_cortex" && (
          <PixelCortexWorkspace
            activeTab={pixelCortexTab}
            onSelectTab={setPixelCortexTab}
            onSwitchBrand={(targetBrand) => {
              handleSelectBrand(targetBrand);
              if (targetBrand === "system_shapers") {
                setActiveTab("insights");
              } else {
                setPixelCortexTab("pc_insights");
              }
            }}
          />
        )}

        {activeBrand === "system_shapers" && activeTab === "studio" && (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Primary Left Column: Audio Deck + Script Workbench */}
            <div className="flex flex-col gap-6 lg:col-span-8">
              <WaveformDeck
                activeTake={activeTake}
                exportFormat={exportFormat}
                onChangeExportFormat={setExportFormat}
                isGenerating={isSynthesizingAny}
                isConvertingWav={Boolean(activeTake && convertingTakeId === activeTake.id)}
                generatingLabel={generatingLabel}
                isPlaying={isPlaying}
                currentTime={currentTime}
                duration={duration}
                playbackRate={playbackRate}
                isMuted={isMuted}
                provider={provider}
                voiceLabel={activeVoiceLabel}
                estimatedSeconds={stats.estimatedSeconds}
                onTogglePlay={handleTogglePlay}
                onSeek={handleSeek}
                onSkip={handleSkip}
                onChangeRate={setPlaybackRate}
                onToggleMute={() => setIsMuted((m) => !m)}
                onDownload={handleDownloadTake}
                onGenerateFull={handleGenerateFull}
              />

              <ScriptWorkbench
                projectTitle={projectTitle}
                onChangeProjectTitle={setProjectTitle}
                scriptText={scriptText}
                onChangeScriptText={handleScriptTextChange}
                timedBeats={timedBeats}
                stats={stats}
                editorMode={editorMode}
                onChangeEditorMode={setEditorMode}
                activeBeatIndex={activeBeatIndex}
                hasFullAudio={Boolean(fullAudioTake)}
                auditioningBeatIndex={auditioningBeatIndex}
                isGeneratingFull={isGeneratingFull}
                onUpdateBeatText={handleUpdateBeatText}
                onAddBeat={handleAddBeat}
                onRemoveBeat={handleRemoveBeat}
                onAuditionBeat={handleAuditionBeat}
                onSeekToBeat={handleSeekToBeat}
                onClearScript={handleClearScript}
                onLoadSample={handleLoadSample}
                multiVoiceEnabled={
                  narrationMode === "multi" ||
                  (narrationMode === "auto" && hasDialogueForMultiVoice(scriptText))
                }
                hasDialogue={hasDialogueForMultiVoice(scriptText)}
                onToggleMultiVoice={() => {
                  const next = narrationMode === "multi" ? "single" : "multi";
                  setNarrationMode(next);
                  setMultiVoiceEnabled(next === "multi");
                }}
              />
            </div>

            {/* Right Configuration Rail */}
            <div className="lg:col-span-4 lg:sticky lg:top-6">
              <VoiceConfigPanel
                provider={provider}
                onChangeProvider={setProvider}
                selectedVoiceId={voiceId}
                onSelectVoice={handleSelectVoice}
                selectedStyleId={styleId}
                onSelectStyle={handleSelectStyle}
                customStylePrompt={customStylePrompt}
                onChangeCustomStylePrompt={setCustomStylePrompt}
                pace={pace}
                onChangePace={setPace}
                targetDuration={targetDuration}
                onChangeTargetDuration={setTargetDuration}
                broadcastWarmth={broadcastWarmth}
                onChangeBroadcastWarmth={setBroadcastWarmth}
                autoTaglish={autoTaglish}
                onChangeAutoTaglish={setAutoTaglish}
                scriptText={scriptText}
                autoPronunciationCoach={autoPronunciationCoach}
                onChangeAutoPronunciationCoach={setAutoPronunciationCoach}
                pronunciationRules={pronunciationRules}
                onAddPronunciationRule={handleAddPronunciationRule}
                onTogglePronunciationRule={handleTogglePronunciationRule}
                onDeletePronunciationRule={handleDeletePronunciationRule}
                onScanPronunciation={() => void handleScanPronunciation()}
                isScanningPronunciation={isScanningPronunciation}
                coachSuggestions={coachSuggestions}
                coachGuidance={coachGuidance}
                lastAppliedFixes={lastAppliedFixes}
                exportFormat={exportFormat}
                onChangeExportFormat={setExportFormat}
                pronunciationNotes={pronunciationNotes}
                onChangePronunciationNotes={setPronunciationNotes}
                elevenLabsConfigured={elevenLabsConfigured}
                elevenLabsLoading={elevenLabsLoading}
                elevenLabsError={elevenLabsError}
                elevenLabsVoices={elevenLabsVoices}
                elevenLabsSubscription={elevenLabsSubscription}
                elevenLabsVoiceId={elevenLabsVoiceId}
                onSelectElevenLabsVoice={setElevenLabsVoiceId}
                elevenLabsModel={elevenLabsModel}
                onChangeElevenLabsModel={setElevenLabsModel}
                elevenLabsTaglishMode={elevenLabsTaglishMode}
                onChangeElevenLabsTaglishMode={setElevenLabsTaglishMode}
                onRefreshElevenLabs={() => void loadElevenLabsVoices()}
                narrationMode={narrationMode}
                onChangeNarrationMode={setNarrationMode}
                multiVoiceEnabled={multiVoiceEnabled}
                onChangeMultiVoiceEnabled={setMultiVoiceEnabled}
                multiVoiceMaleId={multiVoiceMaleId}
                onChangeMultiVoiceMaleId={setMultiVoiceMaleId}
                multiVoiceFemaleId={multiVoiceFemaleId}
                onChangeMultiVoiceFemaleId={setMultiVoiceFemaleId}
                multiVoiceOverrides={multiVoiceOverrides}
                onCycleMultiVoiceRole={(segmentIndex, currentRole) => {
                  const nextRole: MultiVoiceRole =
                    currentRole === "narrator"
                      ? "male"
                      : currentRole === "male"
                        ? "female"
                        : "narrator";
                  setMultiVoiceOverrides((prev) => ({
                    ...prev,
                    [segmentIndex]: nextRole,
                  }));
                }}
                onResetMultiVoiceOverrides={() => setMultiVoiceOverrides({})}
                estimatedSeconds={stats.estimatedSeconds}
                wordCount={stats.wordCount}
                isGenerating={isSynthesizingAny}
                onGenerateFull={handleGenerateFull}
              />
            </div>
          </div>
        )}

        {activeBrand === "system_shapers" && activeTab === "beats" && (
          <div className="flex flex-col gap-6">
            <WaveformDeck
              activeTake={activeTake}
              exportFormat={exportFormat}
              onChangeExportFormat={setExportFormat}
              isGenerating={isSynthesizingAny}
              isConvertingWav={Boolean(activeTake && convertingTakeId === activeTake.id)}
              generatingLabel={generatingLabel}
              isPlaying={isPlaying}
              currentTime={currentTime}
              duration={duration}
              playbackRate={playbackRate}
              isMuted={isMuted}
              provider={provider}
              voiceLabel={activeVoiceLabel}
              estimatedSeconds={stats.estimatedSeconds}
              onTogglePlay={handleTogglePlay}
              onSeek={handleSeek}
              onSkip={handleSkip}
              onChangeRate={setPlaybackRate}
              onToggleMute={() => setIsMuted((m) => !m)}
              onDownload={handleDownloadTake}
              onGenerateFull={handleGenerateFull}
            />
            <ScriptWorkbench
              projectTitle={projectTitle}
              onChangeProjectTitle={setProjectTitle}
              scriptText={scriptText}
              onChangeScriptText={handleScriptTextChange}
              timedBeats={timedBeats}
              stats={stats}
              editorMode="beats"
              onChangeEditorMode={setEditorMode}
              activeBeatIndex={activeBeatIndex}
              hasFullAudio={Boolean(fullAudioTake)}
              auditioningBeatIndex={auditioningBeatIndex}
              isGeneratingFull={isGeneratingFull}
              onUpdateBeatText={handleUpdateBeatText}
              onAddBeat={handleAddBeat}
              onRemoveBeat={handleRemoveBeat}
              onAuditionBeat={handleAuditionBeat}
              onSeekToBeat={handleSeekToBeat}
              onClearScript={handleClearScript}
              onLoadSample={handleLoadSample}
              showFullHeaderControls={false}
            />
          </div>
        )}

        {activeBrand === "system_shapers" && activeTab === "takes" && (
          <TakesView
            takes={takes}
            activeTakeId={activeTakeId}
            isPlaying={isPlaying}
            isGenerating={isSynthesizingAny}
            convertingTakeId={convertingTakeId}
            voiceLabel={activeVoiceLabel}
            onSelectAndPlayTake={handleSelectAndPlayTake}
            onDownloadTake={handleDownloadTake}
            onDeleteTake={handleDeleteTake}
            onGenerateFull={handleGenerateFull}
          />
        )}

        {activeBrand === "system_shapers" && activeTab === "srt" && (
          <SrtExportView
            timedBeats={timedBeats}
            isCalibratedToAudio={Boolean(fullAudioTake)}
            totalDurationSeconds={timingBaseDuration}
            onDownloadSrt={handleDownloadSrt}
          />
        )}

        {activeBrand === "system_shapers" && activeTab === "topics" && (
          <TopicsTableView
            onOpenInStudio={(title) => {
              setProjectTitle(title);
              setActiveTab("studio");
            }}
          />
        )}

        {activeBrand === "system_shapers" && activeTab === "insights" && (
          <PageInsightsView
            brand="system_shapers"
            onSwitchBrand={(targetBrand) => {
              handleSelectBrand(targetBrand);
              if (targetBrand === "pixel_cortex") {
                setPixelCortexTab("pc_insights");
              } else {
                setActiveTab("insights");
              }
            }}
          />
        )}

        {activeBrand === "system_shapers" && activeTab === "admin" && <AdminGptTrackerView />}
        </div>
      </main>
    </div>
  );
}
