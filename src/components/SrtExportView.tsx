"use client";

import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import {
  formatSrtTimestamp,
  generateSrt,
  type TimedBeat,
} from "@/utils/scriptUtils";

interface SrtExportViewProps {
  timedBeats: TimedBeat[];
  isCalibratedToAudio: boolean;
  totalDurationSeconds: number;
  onDownloadSrt: (srtContent: string) => void;
}

export function SrtExportView({
  timedBeats,
  isCalibratedToAudio,
  totalDurationSeconds,
  onDownloadSrt,
}: SrtExportViewProps) {
  const [copied, setCopied] = useState(false);
  const srtContent = generateSrt(timedBeats);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(srtContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  return (
    <section
      aria-label="SRT subtitle export"
      className="rounded-xl border border-[#E5E3DC] bg-[#FFFFFF] dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#ECEAE4] px-6 py-5 dark:border-[#2E2E2A]">
        <div>
          <h1 className="font-display text-xl font-bold tracking-tight text-[#171715] dark:text-[#F5F4EF]">
            SRT Caption Export
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
            <span className="font-mono tabular-nums">{timedBeats.length} cues</span>
            <span aria-hidden="true">·</span>
            <span>
              {isCalibratedToAudio
                ? `Synced to rendered MP3 (${totalDurationSeconds.toFixed(1)}s)`
                : `Estimated timing (${totalDurationSeconds.toFixed(1)}s) — render full audio for exact sync`}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            disabled={timedBeats.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3.5 text-xs font-medium text-[#171715] transition-colors hover:bg-[#FAF9F6] disabled:opacity-45 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925] whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                <span>Copied SRT</span>
              </>
            ) : (
              <>
                <Copy
                  className="h-3.5 w-3.5 text-[#5F5E5A] dark:text-[#A3A199]"
                  aria-hidden="true"
                />
                <span>Copy SRT</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => onDownloadSrt(srtContent)}
            disabled={timedBeats.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#171715] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#2C2C28] disabled:opacity-45 dark:bg-[#E85D3B] dark:hover:bg-[#D94826] whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Download .srt</span>
          </button>
        </div>
      </div>

      {timedBeats.length === 0 ? (
        <div className="px-6 py-14 text-center text-sm text-[#5F5E5A] dark:text-[#A3A199]">
          Add script text in the Studio view to generate timed SRT subtitles.
        </div>
      ) : (
        <div className="grid grid-cols-1 divide-y divide-[#ECEAE4] dark:divide-[#2E2E2A] lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          {/* Structured cue table */}
          <div className="overflow-x-auto lg:col-span-7">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#ECEAE4] bg-[#FAF9F6] text-[#5F5E5A] dark:border-[#2E2E2A] dark:bg-[#141413] dark:text-[#A3A199]">
                  <th className="py-2.5 pl-6 pr-3 font-medium">Cue</th>
                  <th className="px-3 py-2.5 font-medium">Timecode</th>
                  <th className="py-2.5 pl-3 pr-6 font-medium">Caption Text</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECEAE4] dark:divide-[#2E2E2A]">
                {timedBeats.map((beat) => (
                  <tr
                    key={beat.id}
                    className="hover:bg-[#FAF9F6] dark:hover:bg-[#222220]"
                  >
                    <td className="py-3 pl-6 pr-3 align-top font-mono tabular-nums text-[#8A8882] dark:text-[#78756E]">
                      {String(beat.index).padStart(2, "0")}
                    </td>
                    <td className="px-3 py-3 align-top font-mono text-[11px] tabular-nums text-[#5F5E5A] dark:text-[#A3A199] whitespace-nowrap">
                      {formatSrtTimestamp(beat.startSeconds)}
                      <br />
                      {formatSrtTimestamp(beat.endSeconds)}
                    </td>
                    <td className="py-3 pl-3 pr-6 align-top text-[13px] leading-relaxed text-[#171715] dark:text-[#F5F4EF]">
                      {beat.text}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Raw SRT preview */}
          <div className="bg-[#FAF9F6] p-6 dark:bg-[#141413] lg:col-span-5">
            <h2 className="mb-3 text-xs font-semibold text-[#171715] dark:text-[#F5F4EF]">
              SubRip (.srt) Output
            </h2>
            <pre
              data-testid="srt-preview"
              className="max-h-[540px] overflow-auto whitespace-pre-wrap rounded-lg border border-[#E5E3DC] bg-white p-4 font-mono text-xs leading-relaxed text-[#171715] dark:border-[#2E2E2A] dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
            >
              {srtContent}
            </pre>
          </div>
        </div>
      )}
    </section>
  );
}
