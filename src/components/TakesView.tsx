"use client";

import { Download, Loader2, Pause, Play, Trash2, Volume2 } from "lucide-react";
import type { AudioExportFormat, AudioTake } from "@/types";
import { formatTimecode } from "@/utils/scriptUtils";
import { formatFileSize } from "@/utils/wavUtils";

interface TakesViewProps {
  takes: AudioTake[];
  activeTakeId: string | null;
  isPlaying: boolean;
  isGenerating: boolean;
  convertingTakeId?: string | null;
  voiceLabel: string;
  onSelectAndPlayTake: (take: AudioTake) => void;
  onDownloadTake: (take: AudioTake, format: AudioExportFormat) => void;
  onDeleteTake: (takeId: string) => void;
  onGenerateFull: () => void;
}

export function TakesView({
  takes,
  activeTakeId,
  isPlaying,
  isGenerating,
  convertingTakeId = null,
  voiceLabel,
  onSelectAndPlayTake,
  onDownloadTake,
  onDeleteTake,
  onGenerateFull,
}: TakesViewProps) {
  return (
    <section
      aria-label="Rendered audio takes"
      className="rounded-xl border border-[#E5E3DC] bg-[#FFFFFF] dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECEAE4] px-6 py-5 dark:border-[#2E2E2A]">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-[#171715] dark:text-[#F5F4EF]">
            Session Takes
          </h1>
          <p className="mt-1 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
            Compare Gemini and ElevenLabs voices, styles, and beat auditions rendered during this session.
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-[#5F5E5A] dark:text-[#A3A199]">
          {takes.length} {takes.length === 1 ? "take" : "takes"}
        </span>
      </div>

      {takes.length === 0 ? (
        <div className="px-6 py-16 text-center">
          <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-lg bg-[#F2F0EA] text-[#5F5E5A] dark:bg-[#222220] dark:text-[#A3A199]">
            <Volume2 className="h-5 w-5" aria-hidden="true" />
          </div>
          <h2 className="font-display text-base font-semibold text-[#171715] dark:text-[#F5F4EF]">
            No audio takes rendered yet
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed text-[#5F5E5A] dark:text-[#A3A199]">
            Generate a full narration take with {voiceLabel} or audition any individual beat to compare takes and download MP3 or WAV audio files.
          </p>
          <button
            type="button"
            onClick={onGenerateFull}
            disabled={isGenerating}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#D94826] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BE3B1C] disabled:opacity-60"
          >
            <Volume2 className="h-4 w-4" aria-hidden="true" />
            <span>Generate First Take</span>
          </button>
        </div>
      ) : (
        <ul className="divide-y divide-[#ECEAE4] dark:divide-[#2E2E2A]">
          {takes.map((take) => {
            const isCurrent = take.id === activeTakeId;
            const isCurrentPlaying = isCurrent && isPlaying;
            return (
              <li
                key={take.id}
                className={`flex flex-wrap items-center justify-between gap-4 px-6 py-4 transition-colors ${
                  isCurrent
                    ? "bg-[#FDF3F0] dark:bg-[#2C1814]"
                    : "hover:bg-[#FAF9F6] dark:hover:bg-[#222220]"
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onSelectAndPlayTake(take)}
                    aria-label={
                      isCurrentPlaying
                        ? `Pause ${take.label}`
                        : `Play ${take.label}`
                    }
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isCurrent
                        ? "bg-[#D94826] text-white hover:bg-[#BE3B1C]"
                        : "bg-[#171715] text-white hover:bg-[#2C2C28] dark:bg-[#2E2E2A] dark:hover:bg-[#3A3934]"
                    }`}
                  >
                    {isCurrentPlaying ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
                      {take.label}
                    </p>
                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                      <span className="rounded bg-[#F2F0EA] px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase text-[#171715] dark:bg-[#2A2925] dark:text-[#F5F4EF]">
                        {take.provider === "elevenlabs" ? "ElevenLabs" : "Gemini"}
                      </span>
                      <span className="font-mono text-[#171715] dark:text-[#F5F4EF]">
                        {take.voiceLabel || take.voiceId}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{take.styleLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {formatTimecode(take.durationSeconds)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        MP3 {formatFileSize(take.mp3ByteLength)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{take.createdAt}</span>
                    </div>
                  </div>
                </div>

                {/* Mini waveform bars */}
                <div
                  aria-hidden="true"
                  className="hidden h-8 w-36 items-center gap-[2px] lg:flex"
                >
                  {take.peaks.slice(0, 36).map((p, idx) => (
                    <span
                      key={idx}
                      style={{ height: `${Math.max(15, Math.round(p * 100))}%` }}
                      className={`w-[2px] rounded-full ${
                        isCurrent
                          ? "bg-[#D94826] dark:bg-[#E85D3B]"
                          : "bg-[#D4D1C7] dark:bg-[#3A3934]"
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onDownloadTake(take, "mp3")}
                    aria-label={`Download ${take.label} as MP3`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#171715] bg-[#171715] px-3 text-xs font-medium text-white transition-colors hover:bg-[#2C2C28] dark:border-[#E85D3B] dark:bg-[#E85D3B] dark:hover:bg-[#D94826] whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>MP3</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDownloadTake(take, "wav")}
                    disabled={convertingTakeId === take.id}
                    aria-label={`Download ${take.label} as WAV`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-medium text-[#171715] transition-colors hover:border-[#171715] disabled:opacity-50 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#F5F4EF] whitespace-nowrap"
                  >
                    {convertingTakeId === take.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#D94826]" aria-hidden="true" />
                    ) : (
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>WAV</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTake(take.id)}
                    aria-label={`Delete take ${take.label}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#8A8882] transition-colors hover:bg-[#F2F0EA] hover:text-[#DC2626] dark:hover:bg-[#2A2925]"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
