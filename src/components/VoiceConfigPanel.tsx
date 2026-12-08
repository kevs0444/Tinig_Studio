"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Loader2, Volume2 } from "lucide-react";
import {
  STYLE_PRESETS,
  VOICE_PROFILES,
  type PaceOption,
} from "@/data/scriptData";
import type { AudioExportFormat } from "@/types";
import { formatTimecode } from "@/utils/scriptUtils";

interface VoiceConfigPanelProps {
  selectedVoiceId: string;
  onSelectVoice: (voiceId: string) => void;
  selectedStyleId: string;
  onSelectStyle: (styleId: string) => void;
  customStylePrompt: string;
  onChangeCustomStylePrompt: (value: string) => void;
  pace: PaceOption;
  onChangePace: (pace: PaceOption) => void;
  exportFormat: AudioExportFormat;
  onChangeExportFormat: (format: AudioExportFormat) => void;
  pronunciationNotes: string;
  onChangePronunciationNotes: (value: string) => void;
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
  selectedVoiceId,
  onSelectVoice,
  selectedStyleId,
  onSelectStyle,
  customStylePrompt,
  onChangeCustomStylePrompt,
  pace,
  onChangePace,
  exportFormat,
  onChangeExportFormat,
  pronunciationNotes,
  onChangePronunciationNotes,
  estimatedSeconds,
  wordCount,
  isGenerating,
  onGenerateFull,
}: VoiceConfigPanelProps) {
  const [showPronunciation, setShowPronunciation] = useState(
    Boolean(pronunciationNotes.trim())
  );

  return (
    <aside
      aria-label="Voice configuration"
      className="rounded-xl border border-[#E5E3DC] bg-[#FFFFFF] p-5"
    >
      <div className="mb-4">
        <h2 className="font-display text-lg font-semibold text-[#171715]">
          Voice &amp; Delivery
        </h2>
        <p className="mt-0.5 text-xs text-[#5F5E5A]">
          Filipino (Philippines) speech profile · MP3 &amp; WAV export
        </p>
      </div>

      {/* Voice Profile Selector */}
      <div className="mb-4">
        <div className="mb-2 flex items-baseline justify-between">
          <span id="voice-profile-label" className="text-xs font-semibold text-[#171715]">
            Voice Profile
          </span>
          <span className="font-mono text-xs text-[#5F5E5A]">fil-PH</span>
        </div>

        <div
          role="radiogroup"
          aria-labelledby="voice-profile-label"
          className="divide-y divide-[#ECEAE4] rounded-lg border border-[#E5E3DC]"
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
                  isSelected ? "bg-[#FDF3F0]" : "bg-white hover:bg-[#FAF9F6]"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                    <span
                      className={`font-mono text-xs font-medium ${
                        isSelected ? "text-[#D94826]" : "text-[#171715]"
                      }`}
                    >
                      {voice.label}
                    </span>
                    <span aria-hidden="true" className="text-xs text-[#B5B2A8]">
                      ·
                    </span>
                    <span className="text-xs text-[#5F5E5A]">
                      {voice.gender} · {voice.role}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-snug text-[#5F5E5A]">
                    {voice.description}
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={`mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    isSelected
                      ? "border-[#D94826] bg-[#D94826]"
                      : "border-[#C9C6BC] bg-white"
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
        <span id="style-preset-label" className="mb-2 block text-xs font-semibold text-[#171715]">
          Delivery Style
        </span>
        <div
          role="group"
          aria-labelledby="style-preset-label"
          className="grid grid-cols-2 gap-1 rounded-lg bg-[#F2F0EA] p-1"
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
                    ? "bg-white text-[#171715] shadow-xs"
                    : "text-[#5F5E5A] hover:text-[#171715]"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <label
          htmlFor="direction-prompt"
          className="mt-2.5 mb-1 block text-xs font-medium text-[#5F5E5A]"
        >
          Voice direction notes
        </label>
        <textarea
          id="direction-prompt"
          rows={2}
          value={customStylePrompt}
          onChange={(e) => onChangeCustomStylePrompt(e.target.value)}
          placeholder="Optional tone, emotion, or emphasis instructions..."
          className="w-full resize-none rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:bg-white focus:outline-none"
        />
      </div>

      {/* Speaking Pace */}
      <div className="mb-4">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span id="pace-label" className="text-xs font-semibold text-[#171715]">
            Speaking Pace
          </span>
          <span className="font-mono text-xs tabular-nums text-[#5F5E5A]">
            {wordCount > 0 ? `Est. ${formatTimecode(estimatedSeconds)}` : "00:00"}
          </span>
        </div>
        <div
          role="group"
          aria-labelledby="pace-label"
          className="grid grid-cols-3 gap-1 rounded-lg bg-[#F2F0EA] p-1"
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
                    ? "bg-white text-[#171715] shadow-xs"
                    : "text-[#5F5E5A] hover:text-[#171715]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Export Format Option */}
      <div className="mb-4">
        <span id="export-format-label" className="mb-1.5 block text-xs font-semibold text-[#171715]">
          Export Format
        </span>
        <div
          role="group"
          aria-labelledby="export-format-label"
          className="grid grid-cols-2 gap-1 rounded-lg bg-[#F2F0EA] p-1"
        >
          <button
            type="button"
            aria-pressed={exportFormat === "mp3"}
            onClick={() => onChangeExportFormat("mp3")}
            className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
              exportFormat === "mp3"
                ? "bg-white text-[#171715] shadow-xs"
                : "text-[#5F5E5A] hover:text-[#171715]"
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
                ? "bg-white text-[#171715] shadow-xs"
                : "text-[#5F5E5A] hover:text-[#171715]"
            }`}
          >
            WAV · 24 kHz
          </button>
        </div>
      </div>

      {/* Optional Custom Pronunciation Notes */}
      <div className="mb-4 border-t border-[#ECEAE4] pt-3.5">
        <button
          type="button"
          onClick={() => setShowPronunciation((v) => !v)}
          aria-expanded={showPronunciation}
          className="flex w-full items-center justify-between text-xs font-medium text-[#5F5E5A] hover:text-[#171715]"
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
              placeholder='e.g. Spell out acronyms, brand names, or place names (e.g. "DOH as D-O-H")'
              className="w-full resize-none rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] px-3 py-2 text-xs leading-relaxed text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:bg-white focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Primary Synthesize Button */}
      <button
        type="button"
        onClick={onGenerateFull}
        disabled={isGenerating}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#D94826] px-4 py-2.5 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#BE3B1C] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
      >
        {isGenerating ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            <span>Synthesizing {selectedVoiceId}...</span>
          </>
        ) : (
          <>
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Generate {selectedVoiceId} Audio</span>
          </>
        )}
      </button>

      <p className="mt-2 text-center font-mono text-[11px] tabular-nums text-[#5F5E5A]">
        {wordCount} {wordCount === 1 ? "word" : "words"} ·{" "}
        {exportFormat === "mp3" ? "MP3 128 kbps" : "WAV 24 kHz 16-bit"}
      </p>
    </aside>
  );
}
