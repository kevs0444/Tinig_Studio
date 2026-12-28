"use client";

import { useEffect, useRef, useState } from "react";
import {
  Download,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Volume2,
  VolumeX,
} from "lucide-react";
import type { AudioExportFormat, AudioTake, TtsProvider } from "@/types";
import { formatTimecode } from "@/utils/scriptUtils";
import { formatFileSize } from "@/utils/wavUtils";

interface WaveformDeckProps {
  activeTake: AudioTake | null;
  exportFormat: AudioExportFormat;
  onChangeExportFormat: (format: AudioExportFormat) => void;
  isGenerating: boolean;
  isConvertingWav?: boolean;
  generatingLabel: string;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  isMuted: boolean;
  provider: TtsProvider;
  voiceLabel: string;
  estimatedSeconds: number;
  onTogglePlay: () => void;
  onSeek: (timeSeconds: number) => void;
  onSkip: (deltaSeconds: number) => void;
  onChangeRate: (rate: number) => void;
  onToggleMute: () => void;
  onDownload: (take: AudioTake, format: AudioExportFormat) => void;
  onGenerateFull: () => void;
}

const PLAYBACK_RATES = [0.85, 1, 1.15, 1.25];

export function WaveformDeck({
  activeTake,
  exportFormat,
  onChangeExportFormat,
  isGenerating,
  isConvertingWav = false,
  generatingLabel,
  isPlaying,
  currentTime,
  duration,
  playbackRate,
  isMuted,
  provider,
  voiceLabel,
  estimatedSeconds,
  onTogglePlay,
  onSeek,
  onSkip,
  onChangeRate,
  onToggleMute,
  onDownload,
  onGenerateFull,
}: WaveformDeckProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDark, setIsDark] = useState(false);

  const effectiveDuration = activeTake ? duration || activeTake.durationSeconds : 0;
  const progress = effectiveDuration > 0 ? Math.min(1, currentTime / effectiveDuration) : 0;

  useEffect(() => {
    const syncTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    const rect = canvas.getBoundingClientRect();
    const width = Math.max(240, rect.width);
    const height = Math.max(64, rect.height);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const peaks = activeTake?.peaks ?? [];
    const barCount = peaks.length > 0 ? peaks.length : 84;
    const gap = 2.5;
    const barWidth = Math.max(2, (width - gap * (barCount - 1)) / barCount);
    const midY = height / 2;

    const playedColor = isDark ? "#E85D3B" : "#D94826";
    const unplayedColor = isDark ? "#3A3934" : "#D4D1C7";
    const idleColor = isDark ? "#2A2925" : "#E4E1D9";
    const playheadColor = isDark ? "#F5F4EF" : "#171715";

    for (let i = 0; i < barCount; i++) {
      const ratio = i / barCount;
      const x = i * (barWidth + gap);

      if (peaks.length > 0) {
        const amp = peaks[i];
        const barH = Math.max(4, amp * (height - 12));
        const y = midY - barH / 2;
        const isPlayed = ratio <= progress;
        ctx.fillStyle = isPlayed ? playedColor : unplayedColor;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, 1.5);
        ctx.fill();
      } else {
        const idleAmp = 0.12 + 0.1 * Math.abs(Math.sin(i * 0.42));
        const barH = Math.max(3, idleAmp * (height - 16));
        const y = midY - barH / 2;
        ctx.fillStyle = idleColor;
        ctx.beginPath();
        ctx.roundRect(x, y, barWidth, barH, 1.5);
        ctx.fill();
      }
    }

    if (activeTake && effectiveDuration > 0) {
      const playheadX = Math.min(width - 1.5, Math.max(0, progress * width));
      ctx.fillStyle = playheadColor;
      ctx.fillRect(playheadX, 4, 1.5, height - 8);
    }
  }, [activeTake, progress, effectiveDuration, isDark]);

  const handleWaveformClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!activeTake || effectiveDuration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    onSeek(ratio * effectiveDuration);
  };

  const activeFormatSpec = activeTake
    ? exportFormat === "mp3"
      ? `${activeTake.bitrateKbps || 128} kbps MP3 (${formatFileSize(activeTake.mp3ByteLength)})`
      : `${(activeTake.sampleRate / 1000).toFixed(activeTake.sampleRate % 1000 === 0 ? 0 : 1)} kHz WAV (${formatFileSize(activeTake.wavByteLength)})`
    : null;

  const displayProvider = activeTake ? activeTake.provider : provider;
  const displayVoice = activeTake ? activeTake.voiceLabel || activeTake.voiceId : voiceLabel;

  return (
    <section
      aria-label="Studio audio deck"
      data-testid="waveform-deck"
      data-audio-ready={activeTake ? "true" : "false"}
      className="rounded-xl border border-[#E5E3DC] bg-[#FFFFFF] p-5 dark:border-[#2E2E2A] dark:bg-[#1A1A18] sm:p-6"
    >
      {/* Deck top metadata line */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-base font-semibold text-[#171715] dark:text-[#F5F4EF] truncate">
            {isGenerating
              ? generatingLabel || "Synthesizing narration..."
              : activeTake
                ? activeTake.label
                : "Audio Output Deck"}
          </h2>
          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
            <span className="rounded bg-[#F2F0EA] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-[#171715] dark:bg-[#2A2925] dark:text-[#F5F4EF]">
              {displayProvider === "elevenlabs" ? "ElevenLabs" : "Gemini"}
            </span>
            <span className="font-mono text-[#171715] dark:text-[#F5F4EF] whitespace-nowrap">
              {displayVoice}
            </span>
            {activeTake ? (
              <>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">{activeTake.styleLabel}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums whitespace-nowrap">
                  {activeFormatSpec}
                </span>
              </>
            ) : (
              <>
                <span aria-hidden="true">·</span>
                <span className="whitespace-nowrap">Ready to render</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums whitespace-nowrap">
                  Est. {formatTimecode(estimatedSeconds)}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span
            data-testid="deck-timecode"
            className="font-mono text-sm font-medium tabular-nums text-[#171715] dark:text-[#F5F4EF]"
          >
            {formatTimecode(currentTime)}{" "}
            <span className="text-[#8A8882] dark:text-[#78756E]">/</span>{" "}
            {formatTimecode(activeTake ? effectiveDuration : estimatedSeconds)}
          </span>
        </div>
      </div>

      {/* Interactive Waveform Canvas */}
      <div className="relative mb-5 overflow-hidden rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 dark:border-[#2E2E2A] dark:bg-[#141413]">
        <canvas
          ref={canvasRef}
          onClick={handleWaveformClick}
          data-testid="waveform-canvas"
          className={`block h-[72px] w-full ${
            activeTake ? "cursor-pointer" : "cursor-default"
          }`}
          aria-label={
            activeTake
              ? "Audio waveform scrubber. Click anywhere to seek playback."
              : "Empty audio waveform preview"
          }
        />

        {isGenerating && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#FAF9F6]/85 backdrop-blur-[1px] dark:bg-[#141413]/85">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#171715] dark:text-[#F5F4EF]">
              <Loader2 className="h-4 w-4 animate-spin text-[#D94826]" aria-hidden="true" />
              <span>{generatingLabel || `Rendering studio audio with ${voiceLabel}...`}</span>
            </div>
          </div>
        )}

        {!activeTake && !isGenerating && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="rounded-md bg-[#FAF9F6]/90 px-3 py-1 text-center text-xs font-medium text-[#5F5E5A] dark:bg-[#141413]/90 dark:text-[#A3A199]">
              Generate narration or audition any beat to inspect waveform and download MP3 or WAV
            </span>
          </div>
        )}
      </div>

      {/* Transport & Export Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={activeTake ? onTogglePlay : onGenerateFull}
            disabled={isGenerating}
            aria-label={
              activeTake
                ? isPlaying
                  ? "Pause narration"
                  : "Play narration"
                : "Generate voice narration"
            }
            className="inline-flex h-10 min-w-[40px] items-center justify-center gap-2 rounded-lg bg-[#171715] px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-[#2C2C28] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#E85D3B] dark:hover:bg-[#D94826] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>{activeTake ? "Play" : "Generate"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSkip(-5)}
            disabled={!activeTake}
            aria-label="Skip back 5 seconds"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E3DC] bg-white text-[#171715] transition-colors hover:bg-[#F4F3EE] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onSkip(5)}
            disabled={!activeTake}
            aria-label="Skip forward 5 seconds"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E3DC] bg-white text-[#171715] transition-colors hover:bg-[#F4F3EE] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
          >
            <RotateCw className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            disabled={!activeTake}
            aria-label={isMuted ? "Unmute audio" : "Mute audio"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E5E3DC] bg-white text-[#171715] transition-colors hover:bg-[#F4F3EE] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
          >
            {isMuted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Speed segmented control */}
          <div
            role="group"
            aria-label="Playback speed"
            className="inline-flex items-center rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
          >
            {PLAYBACK_RATES.map((rate) => {
              const active = playbackRate === rate;
              return (
                <button
                  key={rate}
                  type="button"
                  onClick={() => onChangeRate(rate)}
                  aria-pressed={active}
                  className={`rounded-md px-2 py-1 font-mono text-xs font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                      : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                  }`}
                >
                  {rate === 1 ? "1.0x" : `${rate}x`}
                </button>
              );
            })}
          </div>

          {/* Export format toggle (MP3 / WAV) + Download button */}
          <div className="flex items-center gap-1.5">
            <div
              role="group"
              aria-label="Download audio format"
              className="inline-flex items-center rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
            >
              {(["mp3", "wav"] as AudioExportFormat[]).map((fmt) => {
                const active = exportFormat === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => onChangeExportFormat(fmt)}
                    aria-pressed={active}
                    className={`rounded-md px-2.5 py-1 font-mono text-xs font-medium uppercase transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                        : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                    }`}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => activeTake && onDownload(activeTake, exportFormat)}
              disabled={!activeTake || isConvertingWav}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#D4D1C7] bg-white px-3.5 text-sm font-medium text-[#171715] transition-colors hover:border-[#171715] hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#3A3934] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#F5F4EF] dark:hover:bg-[#2A2925] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94826]"
            >
              {isConvertingWav && exportFormat === "wav" ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#D94826]" aria-hidden="true" />
                  <span>Preparing WAV...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download {exportFormat.toUpperCase()}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
