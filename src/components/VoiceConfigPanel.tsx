"use client";

import { useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from "lucide-react";
import {
  STYLE_PRESETS,
  TARGET_DURATION_OPTIONS,
  VOICE_PROFILES,
  type PaceOption,
  type TargetDurationOption,
} from "@/data/scriptData";
import type {
  AppliedPronunciationFix,
  AudioExportFormat,
  ElevenLabsModelId,
  ElevenLabsSubscriptionInfo,
  ElevenLabsTaglishMode,
  ElevenLabsVoiceItem,
  MultiVoiceRole,
  NarrationMode,
  PronunciationCoachSuggestion,
  PronunciationRule,
  TtsProvider,
} from "@/types";
import { evaluateDurationFit, formatTimecode } from "@/utils/scriptUtils";
import {
  detectCastSummary,
  hasDialogueForMultiVoice,
  parseMultiVoiceScript,
} from "@/utils/multiVoiceParser";
import {
  analyzeScriptProfile,
  normalizeTaglishForTtsDetailed,
  parseCustomPronunciationOverrides,
} from "@/lib/taglishNormalizer";

interface VoiceConfigPanelProps {
  provider: TtsProvider;
  onChangeProvider: (provider: TtsProvider) => void;
  selectedVoiceId: string;
  onSelectVoice: (voiceId: string) => void;
  selectedStyleId: string;
  onSelectStyle: (styleId: string) => void;
  customStylePrompt: string;
  onChangeCustomStylePrompt: (value: string) => void;
  pace: PaceOption;
  onChangePace: (pace: PaceOption) => void;
  targetDuration: TargetDurationOption;
  onChangeTargetDuration: (target: TargetDurationOption) => void;
  broadcastWarmth: boolean;
  onChangeBroadcastWarmth: (value: boolean) => void;
  autoTaglish: boolean;
  onChangeAutoTaglish: (value: boolean) => void;
  autoPronunciationCoach: boolean;
  onChangeAutoPronunciationCoach: (value: boolean) => void;
  pronunciationRules: PronunciationRule[];
  onAddPronunciationRule: (written: string, spoken: string, note?: string) => void;
  onTogglePronunciationRule: (id: string) => void;
  onDeletePronunciationRule: (id: string) => void;
  onScanPronunciation: () => void;
  isScanningPronunciation: boolean;
  coachSuggestions: PronunciationCoachSuggestion[];
  coachGuidance: string;
  lastAppliedFixes: AppliedPronunciationFix[];
  exportFormat: AudioExportFormat;
  onChangeExportFormat: (format: AudioExportFormat) => void;
  pronunciationNotes: string;
  onChangePronunciationNotes: (value: string) => void;
  // ElevenLabs props
  elevenLabsConfigured: boolean | null;
  elevenLabsLoading: boolean;
  elevenLabsError: string | null;
  elevenLabsVoices: ElevenLabsVoiceItem[];
  elevenLabsSubscription: ElevenLabsSubscriptionInfo | null;
  elevenLabsVoiceId: string;
  onSelectElevenLabsVoice: (voiceId: string) => void;
  elevenLabsModel: ElevenLabsModelId;
  onChangeElevenLabsModel: (model: ElevenLabsModelId) => void;
  elevenLabsTaglishMode: ElevenLabsTaglishMode;
  onChangeElevenLabsTaglishMode: (mode: ElevenLabsTaglishMode) => void;
  onRefreshElevenLabs: () => void;
  // Shared metadata
  scriptText?: string;
  narrationMode: NarrationMode;
  onChangeNarrationMode: (mode: NarrationMode) => void;
  multiVoiceEnabled: boolean;
  onChangeMultiVoiceEnabled: (enabled: boolean) => void;
  multiVoiceMaleId: string;
  onChangeMultiVoiceMaleId: (voiceId: string) => void;
  multiVoiceFemaleId: string;
  onChangeMultiVoiceFemaleId: (voiceId: string) => void;
  multiVoiceOverrides: Record<number, MultiVoiceRole>;
  onCycleMultiVoiceRole: (segmentIndex: number, currentRole: MultiVoiceRole) => void;
  onResetMultiVoiceOverrides: () => void;
  estimatedSeconds: number;
  wordCount: number;
  isGenerating: boolean;
  onGenerateFull: () => void;
}

const PACE_OPTIONS: { id: PaceOption; label: string }[] = [
  { id: "measured", label: "Measured" },
  { id: "natural", label: "Natural" },
  { id: "brisk", label: "Brisk" },
];

export function VoiceConfigPanel({
  provider,
  onChangeProvider,
  selectedVoiceId,
  onSelectVoice,
  selectedStyleId,
  onSelectStyle,
  customStylePrompt,
  onChangeCustomStylePrompt,
  pace,
  onChangePace,
  targetDuration,
  onChangeTargetDuration,
  broadcastWarmth,
  onChangeBroadcastWarmth,
  autoTaglish,
  onChangeAutoTaglish,
  autoPronunciationCoach,
  onChangeAutoPronunciationCoach,
  pronunciationRules,
  onAddPronunciationRule,
  onTogglePronunciationRule,
  onDeletePronunciationRule,
  onScanPronunciation,
  isScanningPronunciation,
  coachSuggestions,
  coachGuidance,
  lastAppliedFixes,
  exportFormat,
  onChangeExportFormat,
  pronunciationNotes,
  onChangePronunciationNotes,
  elevenLabsConfigured,
  elevenLabsLoading,
  elevenLabsError,
  elevenLabsVoices,
  elevenLabsSubscription,
  elevenLabsVoiceId,
  onSelectElevenLabsVoice,
  elevenLabsModel,
  onChangeElevenLabsModel,
  elevenLabsTaglishMode,
  onChangeElevenLabsTaglishMode,
  onRefreshElevenLabs,
  scriptText = "",
  narrationMode,
  onChangeNarrationMode,
  multiVoiceEnabled,
  onChangeMultiVoiceEnabled,
  multiVoiceMaleId,
  onChangeMultiVoiceMaleId,
  multiVoiceFemaleId,
  onChangeMultiVoiceFemaleId,
  multiVoiceOverrides,
  onCycleMultiVoiceRole,
  onResetMultiVoiceOverrides,
  estimatedSeconds,
  wordCount,
  isGenerating,
  onGenerateFull,
}: VoiceConfigPanelProps) {
  const [showPronunciation, setShowPronunciation] = useState(
    Boolean(pronunciationNotes.trim())
  );
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [showCastPreview, setShowCastPreview] = useState(false);

  const scriptHasDialogue = useMemo(
    () => (scriptText.trim() ? hasDialogueForMultiVoice(scriptText) : false),
    [scriptText]
  );

  const multiVoiceSegments = useMemo(
    () =>
      scriptText.trim()
        ? parseMultiVoiceScript(scriptText, multiVoiceOverrides)
        : [],
    [scriptText, multiVoiceOverrides]
  );

  const castSummary = useMemo(
    () => detectCastSummary(scriptText, multiVoiceSegments),
    [scriptText, multiVoiceSegments]
  );

  const showCastControls =
    narrationMode === "multi" ||
    (narrationMode === "auto" && castSummary.recommendedMode === "multi");

  const dialogueCount = castSummary.counts.male + castSummary.counts.female;

  const scriptProfile = useMemo(
    () => (scriptText.trim() ? analyzeScriptProfile(scriptText) : null),
    [scriptText]
  );

  const liveFixes = useMemo(() => {
    if (!autoTaglish || !scriptText.trim()) return [];
    const noteRules = parseCustomPronunciationOverrides(pronunciationNotes);
    return normalizeTaglishForTtsDetailed(scriptText, {
      customRules: [...noteRules, ...pronunciationRules],
      includeBaselineLexicon: true,
    }).appliedFixes;
  }, [autoTaglish, scriptText, pronunciationNotes, pronunciationRules]);
  const [showDictionary, setShowDictionary] = useState(false);
  const [newWritten, setNewWritten] = useState("");
  const [newSpoken, setNewSpoken] = useState("");
  const [showPremadeVoices, setShowPremadeVoices] = useState(false);
  const [previewPlayingId, setPreviewPlayingId] = useState<string | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const activeElevenLabsVoice =
    elevenLabsVoices.find((v) => v.id === elevenLabsVoiceId) ?? elevenLabsVoices[0];

  const customVoices = elevenLabsVoices.filter((v) => v.isCustom);
  const premadeVoices = elevenLabsVoices.filter((v) => !v.isCustom);
  const visibleElevenLabsVoices =
    showPremadeVoices || customVoices.length === 0 ? elevenLabsVoices : customVoices;

  const handlePreviewVoice = (voice: ElevenLabsVoiceItem, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!voice.previewUrl) return;

    const audio = previewAudioRef.current;
    if (audio) {
      audio.pause();
      if (previewPlayingId === voice.id) {
        setPreviewPlayingId(null);
        return;
      }
    }

    const nextAudio = new Audio(voice.previewUrl);
    previewAudioRef.current = nextAudio;
    setPreviewPlayingId(voice.id);
    nextAudio.onended = () => setPreviewPlayingId(null);
    nextAudio.onerror = () => setPreviewPlayingId(null);
    void nextAudio.play().catch(() => setPreviewPlayingId(null));
  };

  const activeVoiceSummary =
    provider === "elevenlabs"
      ? activeElevenLabsVoice?.name || "ElevenLabs"
      : selectedVoiceId;

  const quotaRemaining = elevenLabsSubscription?.remainingCharacters ?? null;
  const isLowQuota = quotaRemaining !== null && quotaRemaining < 500;

  return (
    <aside
      aria-label="Voice configuration"
      className="rounded-xl border border-[#E5E3DC] bg-[#FFFFFF] p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
    >
      <div className="mb-4">
        <h2 className="font-display text-lg font-semibold text-[#171715] dark:text-[#F5F4EF]">
          Voice &amp; Delivery
        </h2>
        <p className="mt-0.5 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
          Gemini Filipino &amp; ElevenLabs voices · MP3 &amp; WAV export
        </p>
      </div>

      {/* Engine Switcher */}
      <div className="mb-4">
        <span
          id="voice-engine-label"
          className="mb-1.5 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
        >
          Voice Engine
        </span>
        <div
          role="group"
          aria-labelledby="voice-engine-label"
          className="grid grid-cols-2 gap-1 rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
        >
          <button
            type="button"
            aria-pressed={provider === "gemini"}
            onClick={() => onChangeProvider("gemini")}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              provider === "gemini"
                ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
            }`}
          >
            Gemini TTS
          </button>
          <button
            type="button"
            aria-pressed={provider === "elevenlabs"}
            onClick={() => onChangeProvider("elevenlabs")}
            className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              provider === "elevenlabs"
                ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
            }`}
          >
            ElevenLabs
          </button>
        </div>
      </div>

      {/* Narration Mode Switcher: Auto-Detect vs Single Voice vs Multi-Voice Drama */}
      <div className="mb-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
          <span
            id="narration-mode-label"
            className="text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
          >
            Narration Mode
          </span>
          {scriptText.trim() && (
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-medium ${
                castSummary.recommendedMode === "multi"
                  ? "bg-[#EAF6EE] text-[#166534] dark:bg-[#16291D] dark:text-[#86EFAC]"
                  : "bg-[#F2F0EA] text-[#5F5E5A] dark:bg-[#2A2925] dark:text-[#A3A199]"
              }`}
            >
              Auto: {castSummary.summaryLabel}
            </span>
          )}
        </div>
        <div
          role="group"
          aria-labelledby="narration-mode-label"
          className="grid grid-cols-3 gap-1 rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
        >
          {(
            [
              { id: "auto", label: "Auto-Detect" },
              { id: "single", label: "Single Voice" },
              { id: "multi", label: "Multi-Voice" },
            ] as const
          ).map((opt) => {
            const active = narrationMode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  onChangeNarrationMode(opt.id);
                  onChangeMultiVoiceEnabled(opt.id === "multi");
                  if (opt.id === "multi" || (opt.id === "auto" && scriptHasDialogue)) {
                    setShowCastPreview(true);
                  }
                }}
                className={`rounded-md px-2 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? opt.id === "multi"
                      ? "bg-white text-[#D94826] shadow-xs dark:bg-[#1A1A18] dark:text-[#E85D3B]"
                      : "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {scriptText.trim() && provider === "gemini" && castSummary.narratorGender === "female" && selectedVoiceId !== castSummary.recommendedNarratorVoiceId && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-md border border-[#F2C6BE] bg-[#FDF9F8] px-2.5 py-1.5 text-[11px] dark:border-[#5C2B22] dark:bg-[#241614]">
            <span className="text-[#5F5E5A] dark:text-[#C5B8B4]">
              {castSummary.narratorReason}
            </span>
            <button
              type="button"
              onClick={() => onSelectVoice(castSummary.recommendedNarratorVoiceId)}
              className="shrink-0 font-semibold text-[#D94826] hover:underline dark:text-[#E85D3B]"
            >
              Use Female Narrator
            </button>
          </div>
        )}
      </div>

      {/* Auto-Detect Summary when script is pure Narrator in Auto/Multi mode */}
      {(narrationMode === "auto" || narrationMode === "multi") &&
        scriptText.trim() &&
        !showCastControls && (
          <div className="mb-4 rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-[11px] leading-snug text-[#5F5E5A] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199]">
            <strong className="text-[#171715] dark:text-[#F5F4EF]">
              {castSummary.summaryLabel}:
            </strong>{" "}
            no quoted dialogue or <code className="font-mono text-[10px]">Ate:</code> /{" "}
            <code className="font-mono text-[10px]">Lalaki:</code> tags found, so your
            main Voice Profile reads the whole script. Add quotes to trigger Male/Female actors.
          </div>
        )}

      {/* Multi-Voice Drama Cast Config (shown automatically when dialogue is detected in Auto mode, or when Multi-Voice is selected) */}
      {showCastControls && (
        <div className="mb-4 space-y-2.5 rounded-lg border border-[#F2C6BE] bg-[#FDF9F8] p-3 dark:border-[#5C2B22] dark:bg-[#241614]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-[#171715] dark:text-[#F5F4EF]">
              Detected Cast: {castSummary.summaryLabel}
            </span>
            {dialogueCount > 0 && (
              <span className="rounded bg-[#EAF6EE] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#166534] dark:bg-[#16291D] dark:text-[#86EFAC]">
                {dialogueCount} {dialogueCount === 1 ? "quote" : "quotes"}
              </span>
            )}
          </div>
          <p className="text-[11px] leading-snug text-[#5F5E5A] dark:text-[#C5B8B4]">
            Main voice below reads <strong>Narrator</strong> lines. Quoted dialogue (or{" "}
            <code className="font-mono text-[10px]">Ate:</code> /{" "}
            <code className="font-mono text-[10px]">Lalaki:</code>) uses the cast below:
          </p>
          <div className="grid grid-cols-1 gap-2">
            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-[#5F5E5A] dark:text-[#C5B8B4]">
                Male Character (Kapatid / Kuya / Tatay)
              </span>
              <select
                value={
                  provider === "elevenlabs"
                    ? elevenLabsVoices.some((v) => v.id === multiVoiceMaleId)
                      ? multiVoiceMaleId
                      : elevenLabsVoiceId
                    : VOICE_PROFILES.some((v) => v.id === multiVoiceMaleId)
                      ? multiVoiceMaleId
                      : "fil-PH-Male-Kuya"
                }
                onChange={(e) => onChangeMultiVoiceMaleId(e.target.value)}
                className="w-full rounded-md border border-[#E5E3DC] bg-white px-2.5 py-1.5 text-xs text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#3A3934] dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
              >
                {provider === "elevenlabs"
                  ? elevenLabsVoices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} {v.gender ? `(${v.gender})` : ""}
                      </option>
                    ))
                  : VOICE_PROFILES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.gender} · {v.role}
                      </option>
                    ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block text-[11px] font-medium text-[#5F5E5A] dark:text-[#C5B8B4]">
                Female Character (Ate / Nanay / Lola)
              </span>
              <select
                value={
                  provider === "elevenlabs"
                    ? elevenLabsVoices.some((v) => v.id === multiVoiceFemaleId)
                      ? multiVoiceFemaleId
                      : elevenLabsVoiceId
                    : VOICE_PROFILES.some((v) => v.id === multiVoiceFemaleId)
                      ? multiVoiceFemaleId
                      : "fil-PH-Female-Ate"
                }
                onChange={(e) => onChangeMultiVoiceFemaleId(e.target.value)}
                className="w-full rounded-md border border-[#E5E3DC] bg-white px-2.5 py-1.5 text-xs text-[#171715] focus:border-[#D94826] focus:outline-none dark:border-[#3A3934] dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
              >
                {provider === "elevenlabs"
                  ? elevenLabsVoices.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} {v.gender ? `(${v.gender})` : ""}
                      </option>
                    ))
                  : VOICE_PROFILES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label} — {v.gender} · {v.role}
                      </option>
                    ))}
              </select>
            </label>
          </div>

          {multiVoiceSegments.length > 0 && (
            <div>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowCastPreview((v) => !v)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#171715] hover:text-[#D94826] dark:text-[#F5F4EF] dark:hover:text-[#E85D3B]"
                >
                  {showCastPreview ? (
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>Preview Cast ({multiVoiceSegments.length} segments)</span>
                </button>
                {Object.keys(multiVoiceOverrides).length > 0 && (
                  <button
                    type="button"
                    onClick={onResetMultiVoiceOverrides}
                    className="text-[11px] text-[#5F5E5A] underline hover:text-[#D94826] dark:text-[#A3A199]"
                  >
                    Reset
                  </button>
                )}
              </div>

              {showCastPreview && (
                <div className="mt-2 max-h-52 space-y-1.5 overflow-y-auto rounded-md border border-[#E5E3DC] bg-white p-2 dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
                  {multiVoiceSegments.map((seg, idx) => {
                    const badgeCls =
                      seg.role === "female"
                        ? "bg-[#FCE7F3] text-[#9D174D] dark:bg-[#3A192A] dark:text-[#F9A8D4]"
                        : seg.role === "male"
                          ? "bg-[#DBEAFE] text-[#1E40AF] dark:bg-[#172544] dark:text-[#93C5FD]"
                          : "bg-[#F2F0EA] text-[#44423D] dark:bg-[#2A2925] dark:text-[#D6D3CB]";
                    const badgeLabel =
                      seg.role === "female"
                        ? "Female"
                        : seg.role === "male"
                          ? "Male"
                          : "Narrator";
                    return (
                      <div
                        key={seg.id}
                        className="flex items-start gap-2 text-[11px] leading-snug"
                      >
                        <button
                          type="button"
                          onClick={() => onCycleMultiVoiceRole(idx, seg.role)}
                          title="Click to switch speaker role"
                          className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold transition-opacity hover:opacity-80 ${badgeCls}`}
                        >
                          {badgeLabel}
                        </button>
                        <span className="line-clamp-2 min-w-0 flex-1 text-[#171715] dark:text-[#E7E5DE]">
                          {seg.isQuote ? `“${seg.text}”` : seg.text}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {provider === "gemini" ? (
        <>
          {/* Gemini Voice Profile Selector */}
          <div className="mb-4">
            <div className="mb-2 flex items-baseline justify-between">
              <span
                id="voice-profile-label"
                className="text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
              >
                Voice Profile
              </span>
              <span className="font-mono text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                fil-PH
              </span>
            </div>

            <div
              role="radiogroup"
              aria-labelledby="voice-profile-label"
              className="divide-y divide-[#ECEAE4] rounded-lg border border-[#E5E3DC] dark:divide-[#2E2E2A] dark:border-[#2E2E2A]"
            >
              {VOICE_PROFILES.map((voice) => {
                const isSelected = voice.id === selectedVoiceId;
                return (
                  <button
                    key={voice.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectVoice(voice.id)}
                    className={`flex w-full items-start justify-between gap-3 px-3.5 py-2.5 text-left transition-colors duration-150 first:rounded-t-lg last:rounded-b-lg focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#D94826] ${
                      isSelected
                        ? "bg-[#FDF3F0] dark:bg-[#2C1814]"
                        : "bg-white hover:bg-[#FAF9F6] dark:bg-[#1A1A18] dark:hover:bg-[#222220]"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                        <span
                          className={`font-mono text-xs font-medium ${
                            isSelected
                              ? "text-[#D94826] dark:text-[#E85D3B]"
                              : "text-[#171715] dark:text-[#F5F4EF]"
                          }`}
                        >
                          {voice.label}
                        </span>
                        <span aria-hidden="true" className="text-xs text-[#B5B2A8] dark:text-[#5F5E5A]">
                          ·
                        </span>
                        <span className="text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                          {voice.gender} · {voice.role}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs leading-snug text-[#5F5E5A] dark:text-[#A3A199]">
                        {voice.description}
                      </p>
                    </div>

                    <span
                      aria-hidden="true"
                      className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? "border-[#D94826] bg-[#D94826]"
                          : "border-[#C9C6BC] bg-white dark:border-[#4A4942] dark:bg-[#222220]"
                      }`}
                    >
                      {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Delivery Style Preset */}
          <div className="mb-4">
            <span
              id="style-preset-label"
              className="mb-2 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
            >
              Delivery Style
            </span>
            <div
              role="group"
              aria-labelledby="style-preset-label"
              className="grid grid-cols-2 gap-1 rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
            >
              {STYLE_PRESETS.map((preset) => {
                const active = preset.id === selectedStyleId;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelectStyle(preset.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap truncate ${
                      active
                        ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                        : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <label
              htmlFor="direction-prompt"
              className="mt-2.5 mb-1 block text-xs font-medium text-[#5F5E5A] dark:text-[#A3A199]"
            >
              Voice direction notes
            </label>
            <textarea
              id="direction-prompt"
              rows={2}
              value={customStylePrompt}
              onChange={(e) => onChangeCustomStylePrompt(e.target.value)}
              placeholder="Optional tone, emotion, or emphasis instructions..."
              className="w-full resize-none rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:bg-white focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:placeholder:text-[#78756E] dark:focus:border-[#E85D3B] dark:focus:bg-[#1A1A18]"
            />

            <label className="mt-3 flex cursor-pointer items-start justify-between gap-3 rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2.5 dark:border-[#2E2E2A] dark:bg-[#222220]">
              <div className="min-w-0">
                <span className="block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                  Pinoy Broadcast Mic Warmth
                </span>
                <span className="mt-0.5 block text-[11px] leading-snug text-[#5F5E5A] dark:text-[#A3A199]">
                  Adds warm radio-mic tone closer to ElevenLabs Pinoy Broadcaster
                </span>
              </div>
              <input
                type="checkbox"
                checked={broadcastWarmth}
                onChange={(e) => onChangeBroadcastWarmth(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#D94826]"
              />
            </label>
          </div>
        </>
      ) : (
        <>
          {/* ElevenLabs Credit Quota + Voice Picker */}
          <div className="mb-4 rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] p-3 dark:border-[#2E2E2A] dark:bg-[#222220]">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5F5E5A] dark:text-[#A3A199]">
                  ElevenLabs Credits
                </p>
                {elevenLabsSubscription ? (
                  <p
                    className={`mt-0.5 font-mono text-xs font-medium tabular-nums ${
                      isLowQuota
                        ? "text-[#D97706] dark:text-[#FBBF24]"
                        : "text-[#171715] dark:text-[#F5F4EF]"
                    }`}
                  >
                    {elevenLabsSubscription.remainingCharacters.toLocaleString()} /{" "}
                    {elevenLabsSubscription.characterLimit.toLocaleString()} chars left (
                    {elevenLabsSubscription.tier})
                  </p>
                ) : (
                  <p className="mt-0.5 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                    {elevenLabsLoading
                      ? "Loading account quota..."
                      : elevenLabsConfigured === false
                        ? "ELEVENLABS_API_KEY not configured"
                        : "Quota unavailable"}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onRefreshElevenLabs}
                disabled={elevenLabsLoading}
                aria-label="Refresh ElevenLabs voices and quota"
                title="Refresh ElevenLabs voices and quota"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#E5E3DC] bg-white text-[#5F5E5A] transition-colors hover:text-[#171715] disabled:opacity-50 dark:border-[#2E2E2A] dark:bg-[#1A1A18] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${elevenLabsLoading ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {elevenLabsError && (
            <p className="mb-3 rounded-lg border border-[#F2C6BE] bg-[#FEF4F2] px-3 py-2 text-xs text-[#991B1B] dark:border-[#5C2B22] dark:bg-[#2A1612] dark:text-[#FCA5A5]">
              {elevenLabsError}
            </p>
          )}

          {/* Voice List */}
          <div className="mb-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span
                id="elevenlabs-voice-label"
                className="text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
              >
                Saved Voices ({visibleElevenLabsVoices.length})
              </span>
              {premadeVoices.length > 0 && customVoices.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowPremadeVoices((v) => !v)}
                  className="text-[11px] font-medium text-[#D94826] hover:underline dark:text-[#E85D3B]"
                >
                  {showPremadeVoices
                    ? "Custom only"
                    : `+ Show ${premadeVoices.length} premade`}
                </button>
              )}
            </div>

            {visibleElevenLabsVoices.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[#E5E3DC] p-4 text-center text-xs text-[#5F5E5A] dark:border-[#2E2E2A] dark:text-[#A3A199]">
                {elevenLabsLoading
                  ? "Fetching your ElevenLabs voices..."
                  : "No ElevenLabs voices loaded. Check ELEVENLABS_API_KEY and refresh."}
              </div>
            ) : (
              <div
                role="radiogroup"
                aria-labelledby="elevenlabs-voice-label"
                className="max-h-64 divide-y divide-[#ECEAE4] overflow-y-auto rounded-lg border border-[#E5E3DC] dark:divide-[#2E2E2A] dark:border-[#2E2E2A]"
              >
                {visibleElevenLabsVoices.map((voice) => {
                  const isSelected = voice.id === (activeElevenLabsVoice?.id ?? elevenLabsVoiceId);
                  const isPreviewing = previewPlayingId === voice.id;
                  return (
                    <div
                      key={voice.id}
                      role="radio"
                      tabIndex={0}
                      aria-checked={isSelected}
                      onClick={() => onSelectElevenLabsVoice(voice.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectElevenLabsVoice(voice.id);
                        }
                      }}
                      className={`flex cursor-pointer items-start justify-between gap-2.5 px-3.5 py-2.5 text-left transition-colors ${
                        isSelected
                          ? "bg-[#FDF3F0] dark:bg-[#2C1814]"
                          : "bg-white hover:bg-[#FAF9F6] dark:bg-[#1A1A18] dark:hover:bg-[#222220]"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-xs font-semibold ${
                              isSelected
                                ? "text-[#D94826] dark:text-[#E85D3B]"
                                : "text-[#171715] dark:text-[#F5F4EF]"
                            }`}
                          >
                            {voice.name}
                          </span>
                          {voice.isCustom && (
                            <span className="rounded bg-[#F2F0EA] px-1.5 py-0.5 font-mono text-[10px] text-[#5F5E5A] dark:bg-[#2A2925] dark:text-[#A3A199]">
                              {voice.category}
                            </span>
                          )}
                        </div>
                        {(voice.accent || voice.description) && (
                          <p className="mt-0.5 line-clamp-1 text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                            {voice.accent ? `${voice.accent} · ` : ""}
                            {voice.description || voice.gender}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {voice.previewUrl && (
                          <button
                            type="button"
                            onClick={(e) => handlePreviewVoice(voice, e)}
                            aria-label={`Preview ${voice.name}`}
                            title={`Preview ${voice.name} sample (free)`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-[#E5E3DC] bg-white text-[#5F5E5A] hover:border-[#171715] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                          >
                            {isPreviewing ? (
                              <Square className="h-3 w-3 text-[#D94826]" aria-hidden="true" />
                            ) : (
                              <Play className="h-3 w-3" aria-hidden="true" />
                            )}
                          </button>
                        )}
                        <span
                          aria-hidden="true"
                          className={`flex h-4 w-4 items-center justify-center rounded-full border ${
                            isSelected
                              ? "border-[#D94826] bg-[#D94826]"
                              : "border-[#C9C6BC] bg-white dark:border-[#4A4942] dark:bg-[#222220]"
                          }`}
                        >
                          {isSelected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Model & Language Controls */}
          <div className="mb-4 grid grid-cols-1 gap-3">
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                ElevenLabs Model
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]">
                {(
                  [
                    { id: "eleven_v3", label: "Eleven v3" },
                    { id: "eleven_multilingual_v2", label: "Multilingual v2" },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    aria-pressed={elevenLabsModel === m.id}
                    onClick={() => onChangeElevenLabsModel(m.id)}
                    className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      elevenLabsModel === m.id
                        ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                        : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
                Taglish / Language Mode
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]">
                {(
                  [
                    { id: "taglish", label: "Pinoy Taglish (tl)" },
                    { id: "tagalog", label: "Pure Tagalog (tl)" },
                    { id: "english_ph", label: "English (en)" },
                    { id: "auto", label: "Auto Detect" },
                  ] as const
                ).map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    aria-pressed={elevenLabsTaglishMode === mode.id}
                    onClick={() => onChangeElevenLabsTaglishMode(mode.id)}
                    className={`rounded-md px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                      elevenLabsTaglishMode === mode.id
                        ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                        : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Speaking Pace */}
      <div className="mb-4">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span
            id="pace-label"
            className="text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
          >
            Speaking Pace
          </span>
          <span className="font-mono text-xs tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
            {wordCount > 0 ? `Est. ${formatTimecode(estimatedSeconds)}` : "00:00"}
          </span>
        </div>
        <div
          role="group"
          aria-labelledby="pace-label"
          className="grid grid-cols-3 gap-1 rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
        >
          {PACE_OPTIONS.map((option) => {
            const active = pace === option.id;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={active}
                onClick={() => onChangePace(option.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Measured Duration Target */}
      <div className="mb-4">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span
            id="target-duration-label"
            className="text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
          >
            Measured Duration
          </span>
          <span className="font-mono text-xs tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
            {targetDuration === "auto"
              ? "Free pace"
              : `Target ${formatTimecode(targetDuration)}`}
          </span>
        </div>
        <div
          role="group"
          aria-labelledby="target-duration-label"
          className="grid grid-cols-5 gap-1 rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
        >
          {TARGET_DURATION_OPTIONS.map((opt) => {
            const active = targetDuration === opt.id;
            return (
              <button
                key={String(opt.id)}
                type="button"
                aria-pressed={active}
                onClick={() => onChangeTargetDuration(opt.id)}
                className={`rounded-md px-1.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-white text-[#D94826] shadow-xs dark:bg-[#1A1A18] dark:text-[#E85D3B]"
                    : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {targetDuration !== "auto" && wordCount > 0 && (() => {
          const fit = evaluateDurationFit(wordCount, estimatedSeconds, targetDuration, pace);
          const pct = Math.min(100, Math.round((estimatedSeconds / targetDuration) * 100));
          const toneClasses =
            fit.fit === "on_target"
              ? "border-emerald-200 bg-emerald-50/70 text-emerald-900 dark:border-emerald-800/50 dark:bg-emerald-950/30 dark:text-emerald-200"
              : fit.fit === "slightly_short" || fit.fit === "slightly_long"
                ? "border-amber-200 bg-amber-50/70 text-amber-900 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-200"
                : "border-red-200 bg-red-50/70 text-red-900 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-200";
          const barClasses =
            fit.fit === "on_target"
              ? "bg-emerald-600 dark:bg-emerald-500"
              : fit.fit === "slightly_short" || fit.fit === "slightly_long"
                ? "bg-amber-500 dark:bg-amber-400"
                : "bg-red-500 dark:bg-red-400";
          return (
            <div className={`mt-2 rounded-lg border px-3 py-2 text-[11px] ${toneClasses}`}>
              <div className="flex items-center justify-between font-mono font-semibold tabular-nums">
                <span>
                  Est. {formatTimecode(estimatedSeconds)} / {formatTimecode(targetDuration)}
                </span>
                <span>~{fit.recommendedWords}w ideal</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${barClasses}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
              <p className="mt-1.5 leading-snug">{fit.guidance}</p>
            </div>
          );
        })()}
      </div>

      {/* Dynamic Pronunciation Guard (Algorithmic + AI Coach + Persistent Dictionary — non-destructive to SRT) */}
      <div className="mb-4 rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] p-3 dark:border-[#2E2E2A] dark:bg-[#222220]">
        <label className="flex cursor-pointer items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
              Smart Dynamic Voice (TL · ES · EN)
            </span>
            <span className="mt-0.5 block text-[11px] leading-snug text-[#5F5E5A] dark:text-[#A3A199]">
              Fixes titles (St.→Saint), glides, Spanish ñ/ll/qu, units, &amp; acronyms for TTS only
            </span>
            {scriptProfile && (
              <span className="mt-1.5 inline-flex items-center rounded-full border border-[#E5E3DC] bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#5F5E5A] dark:border-[#34342F] dark:bg-[#1A1A18] dark:text-[#B5B2A8]">
                {scriptProfile.summaryLabel}
              </span>
            )}
          </div>
          <input
            type="checkbox"
            checked={autoTaglish}
            onChange={(e) => onChangeAutoTaglish(e.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-[#D94826]"
          />
        </label>

        {autoTaglish && (
          <label className="mt-2.5 flex cursor-pointer items-start justify-between gap-3 border-t border-[#ECEAE4] pt-2.5 dark:border-[#2E2E2A]">
            <div className="min-w-0">
              <span className="block text-xs font-medium text-[#171715] dark:text-[#F5F4EF]">
                Dynamic AI Pronunciation Coach
              </span>
              <span className="mt-0.5 block text-[11px] leading-snug text-[#5F5E5A] dark:text-[#A3A199]">
                Auto-detects Tagalog stress traps, folklore &amp; science terms in any script
              </span>
            </div>
            <input
              type="checkbox"
              checked={autoPronunciationCoach}
              onChange={(e) => onChangeAutoPronunciationCoach(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#D94826]"
            />
          </label>
        )}

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE4] pt-2.5 dark:border-[#2E2E2A]">
          <button
            type="button"
            onClick={onScanPronunciation}
            disabled={isScanningPronunciation || wordCount === 0}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#D94826]/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-[#D94826] transition-colors hover:bg-[#FDF3F0] disabled:opacity-50 dark:bg-[#1A1A18] dark:text-[#F07858] dark:hover:bg-[#2C1814]"
          >
            {isScanningPronunciation ? (
              <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3 w-3" aria-hidden="true" />
            )}
            <span>{isScanningPronunciation ? "Scanning..." : "Scan Script"}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowLivePreview((v) => !v)}
            disabled={liveFixes.length === 0}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5F5E5A] hover:text-[#171715] disabled:opacity-40 dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
          >
            <span>Preview ({liveFixes.length})</span>
            {showLivePreview ? (
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowDictionary((v) => !v)}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
          >
            <span>
              Dictionary ({pronunciationRules.filter((r) => r.enabled).length})
            </span>
            {showDictionary ? (
              <ChevronUp className="h-3 w-3" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3 w-3" aria-hidden="true" />
            )}
          </button>
        </div>

        {/* Live Non-Destructive TTS Pronunciation Preview */}
        {showLivePreview && liveFixes.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5 rounded-md border border-[#E5E3DC] bg-white p-2 text-[10px] dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
            {liveFixes.slice(0, 24).map((fix) => (
              <span
                key={`${fix.written}-${fix.spoken}`}
                className="inline-flex items-center gap-1 rounded border border-[#ECEAE4] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#E5E3DC]"
              >
                <span className="opacity-70">{fix.written}</span>
                <span className="text-[#8A8882]">→</span>
                <span className="font-semibold text-[#D94826] dark:text-[#F07858]">{fix.spoken}</span>
              </span>
            ))}
          </div>
        )}

        {/* AI Scan Results Preview */}
        {(coachSuggestions.length > 0 || coachGuidance) && (
          <div className="mt-2.5 space-y-1.5 rounded-md border border-[#E5E3DC] bg-white p-2 text-[11px] dark:border-[#2E2E2A] dark:bg-[#1A1A18]">
            <div className="font-semibold text-[#171715] dark:text-[#F5F4EF]">
              Detected pronunciation cues ({coachSuggestions.length})
            </div>
            {coachSuggestions.map((s) => {
              const alreadySaved = pronunciationRules.some(
                (r) => r.written.toLowerCase() === s.written.toLowerCase()
              );
              return (
                <div
                  key={`${s.written}-${s.spoken}`}
                  className="flex items-start justify-between gap-2 border-t border-[#F2F0EA] pt-1.5 dark:border-[#2A2A26]"
                >
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-[#171715] dark:text-[#F5F4EF]">
                      <span>{s.written}</span>
                      {s.spoken.toLowerCase() !== s.written.toLowerCase() && (
                        <>
                          <span className="mx-1 text-[#8A8882]">→</span>
                          <span className="font-semibold text-[#D94826] dark:text-[#F07858]">
                            {s.spoken}
                          </span>
                        </>
                      )}
                    </div>
                    {s.reason && (
                      <p className="text-[10px] leading-snug text-[#5F5E5A] dark:text-[#A3A199]">
                        {s.reason}
                      </p>
                    )}
                  </div>
                  {!alreadySaved && (
                    <button
                      type="button"
                      onClick={() => onAddPronunciationRule(s.written, s.spoken, s.reason)}
                      className="shrink-0 rounded bg-[#F2F0EA] px-1.5 py-0.5 text-[10px] font-semibold text-[#171715] hover:bg-[#E5E3DC] dark:bg-[#2A2A26] dark:text-[#F5F4EF]"
                    >
                      Save
                    </button>
                  )}
                </div>
              );
            })}
            {coachGuidance && (
              <p className="border-t border-[#F2F0EA] pt-1.5 text-[10px] italic text-[#5F5E5A] dark:border-[#2A2A26] dark:text-[#A3A199]">
                Coach note: {coachGuidance}
              </p>
            )}
          </div>
        )}

        {/* Persistent Cross-Project Dictionary Editor */}
        {showDictionary && (
          <div className="mt-2.5 space-y-2 border-t border-[#ECEAE4] pt-2.5 dark:border-[#2E2E2A]">
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="text"
                value={newWritten}
                onChange={(e) => setNewWritten(e.target.value)}
                placeholder="Written (e.g. Santelmo)"
                className="rounded border border-[#E5E3DC] bg-white px-2 py-1 text-[11px] text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
              />
              <input
                type="text"
                value={newSpoken}
                onChange={(e) => setNewSpoken(e.target.value)}
                placeholder="Spoken (e.g. San-tel-mo)"
                className="rounded border border-[#E5E3DC] bg-white px-2 py-1 text-[11px] text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
              />
            </div>
            <button
              type="button"
              disabled={!newWritten.trim() || !newSpoken.trim()}
              onClick={() => {
                onAddPronunciationRule(newWritten, newSpoken);
                setNewWritten("");
                setNewSpoken("");
              }}
              className="inline-flex w-full items-center justify-center gap-1 rounded bg-[#171715] px-2 py-1 text-[11px] font-semibold text-white hover:bg-[#33332F] disabled:opacity-40 dark:bg-[#F5F4EF] dark:text-[#171715]"
            >
              <Plus className="h-3 w-3" aria-hidden="true" />
              <span>Add to Cross-Project Dictionary</span>
            </button>

            <div className="max-h-36 space-y-1 overflow-y-auto pr-0.5">
              {pronunciationRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center justify-between gap-2 rounded bg-white px-2 py-1 text-[11px] dark:bg-[#1A1A18]"
                >
                  <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={rule.enabled}
                      onChange={() => onTogglePronunciationRule(rule.id)}
                      className="h-3.5 w-3.5 shrink-0 accent-[#D94826]"
                    />
                    <span className="truncate font-mono text-[#171715] dark:text-[#F5F4EF]">
                      {rule.written} → {rule.spoken}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => onDeletePronunciationRule(rule.id)}
                    aria-label={`Remove rule for ${rule.written}`}
                    className="shrink-0 text-[#8A8882] hover:text-[#D94826]"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {lastAppliedFixes.length > 0 && (
          <p className="mt-2 border-t border-[#ECEAE4] pt-2 text-[10px] text-[#5F5E5A] dark:border-[#2E2E2A] dark:text-[#A3A199]">
            Last take protected {lastAppliedFixes.length} pronunciation{" "}
            {lastAppliedFixes.length === 1 ? "rule" : "rules"} (SRT captions untouched).
          </p>
        )}
      </div>

      {/* Export Format Option */}
      <div className="mb-4">
        <span
          id="export-format-label"
          className="mb-1.5 block text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]"
        >
          Export Format
        </span>
        <div
          role="group"
          aria-labelledby="export-format-label"
          className="grid grid-cols-2 gap-1 rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
        >
          <button
            type="button"
            aria-pressed={exportFormat === "mp3"}
            onClick={() => onChangeExportFormat("mp3")}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              exportFormat === "mp3"
                ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
            }`}
          >
            MP3 · 128 kbps
          </button>
          <button
            type="button"
            aria-pressed={exportFormat === "wav"}
            onClick={() => onChangeExportFormat("wav")}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              exportFormat === "wav"
                ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
            }`}
          >
            {provider === "elevenlabs" ? "WAV · 44.1 kHz" : "WAV · 24 kHz"}
          </button>
        </div>
      </div>

      {/* Optional Custom Pronunciation Notes (both Gemini & ElevenLabs via word = spoken) */}
      <div className="mb-4 border-t border-[#ECEAE4] pt-3.5 dark:border-[#2E2E2A]">
        <button
          type="button"
          onClick={() => setShowPronunciation((v) => !v)}
          aria-expanded={showPronunciation}
          className="flex w-full items-center justify-between text-xs font-medium text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
        >
          <span>Custom pronunciation notes (optional)</span>
          {showPronunciation ? (
            <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        {showPronunciation && (
          <div className="mt-2">
            <label htmlFor="pronunciation-notes-input" className="sr-only">
              Custom pronunciation notes
            </label>
            <textarea
              id="pronunciation-notes-input"
              rows={2}
              value={pronunciationNotes}
              onChange={(e) => onChangePronunciationNotes(e.target.value)}
              placeholder='Use "word = spoken" (works on both engines), e.g. Bibingka = Bi-bing-ka or Ibalong = I-ba-long'
              className="w-full resize-none rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:bg-white focus:outline-none dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:placeholder:text-[#78756E] dark:focus:border-[#E85D3B] dark:focus:bg-[#1A1A18]"
            />
          </div>
        )}
      </div>

      {/* Primary Synthesize Button */}
      <button
        type="button"
        onClick={onGenerateFull}
        disabled={
          isGenerating || (provider === "elevenlabs" && elevenLabsConfigured === false)
        }
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D94826] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#BE3B1C] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span className="truncate">Synthesizing...</span>
          </>
        ) : (
          <>
            <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">Generate {activeVoiceSummary}</span>
          </>
        )}
      </button>

      <p className="mt-2 text-center font-mono text-[11px] tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
        {wordCount} {wordCount === 1 ? "word" : "words"} ·{" "}
        {exportFormat === "mp3"
          ? "MP3 128 kbps"
          : provider === "elevenlabs"
            ? "WAV 44.1 kHz 16-bit"
            : "WAV 24 kHz 16-bit"}
      </p>
    </aside>
  );
}
