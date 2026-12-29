"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ClipboardPaste,
  Copy,
  Eraser,
  FileText,
  Loader2,
  Play,
  Plus,
  Trash2,
  Upload,
  Users,
} from "lucide-react";
import type { EditorMode } from "@/types";
import {
  formatTimecode,
  type ScriptStats,
  type TimedBeat,
} from "@/utils/scriptUtils";

interface AutoGrowTextareaProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

function AutoGrowTextarea({ id, value, onChange, className }: AutoGrowTextareaProps) {
  const ref = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const syncHeight = () => {
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight}px`;
    };
    syncHeight();

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(syncHeight);
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [value]);

  return (
    <textarea
      ref={ref}
      id={id}
      rows={1}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={className}
    />
  );
}

interface ScriptWorkbenchProps {
  projectTitle: string;
  onChangeProjectTitle: (title: string) => void;
  scriptText: string;
  onChangeScriptText: (
    text: string,
    options?: { suggestTitleIfEmpty?: boolean }
  ) => void;
  timedBeats: TimedBeat[];
  stats: ScriptStats;
  editorMode: EditorMode;
  onChangeEditorMode: (mode: EditorMode) => void;
  activeBeatIndex: number;
  hasFullAudio: boolean;
  auditioningBeatIndex: number | null;
  isGeneratingFull: boolean;
  onUpdateBeatText: (index: number, newText: string) => void;
  onAddBeat: () => void;
  onRemoveBeat: (index: number) => void;
  onAuditionBeat: (beat: TimedBeat) => void;
  onSeekToBeat: (beat: TimedBeat) => void;
  onClearScript: () => void;
  onLoadSample: () => void;
  showFullHeaderControls?: boolean;
  multiVoiceEnabled?: boolean;
  hasDialogue?: boolean;
  onToggleMultiVoice?: () => void;
}

export function ScriptWorkbench({
  projectTitle,
  onChangeProjectTitle,
  scriptText,
  onChangeScriptText,
  timedBeats,
  stats,
  editorMode,
  onChangeEditorMode,
  activeBeatIndex,
  hasFullAudio,
  auditioningBeatIndex,
  isGeneratingFull,
  onUpdateBeatText,
  onAddBeat,
  onRemoveBeat,
  onAuditionBeat,
  onSeekToBeat,
  onClearScript,
  onLoadSample,
  showFullHeaderControls = true,
  multiVoiceEnabled = false,
  hasDialogue = false,
  onToggleMultiVoice,
}: ScriptWorkbenchProps) {
  const [copied, setCopied] = useState(false);
  const [pasteHint, setPasteHint] = useState<string | null>(null);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const fullTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const loadImportedFile = async (file: File) => {
    try {
      const content = await file.text();
      if (!content.trim()) return;
      if (editorMode !== "full") {
        onChangeEditorMode("full");
      }
      onChangeScriptText(content.replace(/\r\n/g, "\n"), {
        suggestTitleIfEmpty: true,
      });
      setPasteHint(`Imported ${file.name}`);
      window.setTimeout(() => setPasteHint(null), 2200);
    } catch {
      setPasteHint("Could not read that file. Paste the text directly instead.");
      window.setTimeout(() => setPasteHint(null), 2600);
    }
  };

  const handleCopy = async () => {
    if (!scriptText.trim()) return;
    try {
      await navigator.clipboard.writeText(scriptText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const handlePaste = async () => {
    if (editorMode !== "full") {
      onChangeEditorMode("full");
    }
    try {
      if (navigator.clipboard && typeof navigator.clipboard.readText === "function") {
        const clip = await navigator.clipboard.readText();
        if (clip.trim()) {
          onChangeScriptText(clip, { suggestTitleIfEmpty: true });
          setPasteHint("Pasted from clipboard");
          window.setTimeout(() => setPasteHint(null), 1800);
          return;
        }
      }
    } catch {
      // Fall through to focus textarea for manual Ctrl+V / Cmd+V
    }
    window.setTimeout(() => {
      fullTextareaRef.current?.focus();
    }, 30);
    setPasteHint("Press Ctrl+V / Cmd+V in the editor to paste");
    window.setTimeout(() => setPasteHint(null), 2600);
  };

  const handleClear = () => {
    onClearScript();
    if (editorMode === "full") {
      window.setTimeout(() => fullTextareaRef.current?.focus(), 20);
    }
  };

  return (
    <section
      aria-label="Narration script editor"
      className="rounded-xl border border-[#E5E3DC] bg-[#FFFFFF] dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
    >
      {/* Project Title + Inline Metadata + Mode Switcher */}
      <div className="flex flex-col gap-3.5 border-b border-[#ECEAE4] p-5 dark:border-[#2E2E2A] sm:p-6">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-start xl:justify-between">
          <div className="min-w-0 flex-1">
            <label htmlFor="project-title-input" className="sr-only">
              Script title
            </label>
            <input
              id="project-title-input"
              type="text"
              value={projectTitle}
              onChange={(e) => onChangeProjectTitle(e.target.value)}
              className="w-full bg-transparent font-display text-xl font-bold tracking-tight text-[#171715] placeholder:text-[#A3A097] focus:outline-none dark:text-[#F5F4EF] dark:placeholder:text-[#5F5E5A] sm:text-2xl"
              placeholder="Untitled Narration"
            />
            <div
              data-testid="script-stats"
              className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#5F5E5A] dark:text-[#A3A199]"
            >
              <span className="font-mono tabular-nums whitespace-nowrap">
                {stats.beatCount} {stats.beatCount === 1 ? "beat" : "beats"}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums whitespace-nowrap">
                {stats.wordCount} {stats.wordCount === 1 ? "word" : "words"}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums whitespace-nowrap">
                {stats.charCount} / 8,000 chars
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums whitespace-nowrap">
                ~{formatTimecode(stats.estimatedSeconds)} est.
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showFullHeaderControls && (
              <div
                role="group"
                aria-label="Script view mode"
                className="inline-flex items-center rounded-lg bg-[#F2F0EA] p-1 dark:bg-[#222220]"
              >
                <button
                  type="button"
                  onClick={() => onChangeEditorMode("full")}
                  aria-pressed={editorMode === "full"}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    editorMode === "full"
                      ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                      : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                  }`}
                >
                  Paste Script
                </button>
                <button
                  type="button"
                  onClick={() => onChangeEditorMode("beats")}
                  aria-pressed={editorMode === "beats"}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    editorMode === "beats"
                      ? "bg-white text-[#171715] shadow-xs dark:bg-[#1A1A18] dark:text-[#F5F4EF]"
                      : "text-[#5F5E5A] hover:text-[#171715] dark:text-[#A3A199] dark:hover:text-[#F5F4EF]"
                  }`}
                >
                  Beat Breakdown
                </button>
              </div>
            )}

            {onToggleMultiVoice && (
              <button
                type="button"
                aria-pressed={multiVoiceEnabled}
                onClick={onToggleMultiVoice}
                title="Switch between single narrator and multi-voice drama cast"
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  multiVoiceEnabled
                    ? "border-[#D94826] bg-[#FDF3F0] text-[#D94826] dark:border-[#E85D3B] dark:bg-[#2C1814] dark:text-[#E85D3B]"
                    : hasDialogue
                      ? "border-[#F2C6BE] bg-[#FEF4F2] text-[#B8391B] hover:border-[#D94826] dark:border-[#5C2B22] dark:bg-[#2A1612] dark:text-[#FCA5A5]"
                      : "border-[#E5E3DC] bg-white text-[#171715] hover:bg-[#FAF9F6] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925]"
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {multiVoiceEnabled
                    ? "Multi-Voice: On"
                    : hasDialogue
                      ? "Enable Multi-Voice"
                      : "Multi-Voice"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePaste}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-medium text-[#171715] transition-colors hover:bg-[#FAF9F6] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925] whitespace-nowrap"
            >
              <ClipboardPaste
                className="h-3.5 w-3.5 text-[#5F5E5A] dark:text-[#A3A199]"
                aria-hidden="true"
              />
              <span>Paste</span>
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void loadImportedFile(file);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-medium text-[#171715] transition-colors hover:bg-[#FAF9F6] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925] whitespace-nowrap"
            >
              <Upload
                className="h-3.5 w-3.5 text-[#5F5E5A] dark:text-[#A3A199]"
                aria-hidden="true"
              />
              <span>Import .txt</span>
            </button>

            <button
              type="button"
              onClick={handleCopy}
              disabled={!scriptText.trim()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-medium text-[#171715] transition-colors hover:bg-[#FAF9F6] disabled:opacity-45 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925] whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#16A34A]" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy
                    className="h-3.5 w-3.5 text-[#5F5E5A] dark:text-[#A3A199]"
                    aria-hidden="true"
                  />
                  <span>Copy</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleClear}
              disabled={!scriptText.trim()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-3 text-xs font-medium text-[#5F5E5A] transition-colors hover:bg-[#FAF9F6] hover:text-[#171715] disabled:opacity-45 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:bg-[#2A2925] dark:hover:text-[#F5F4EF] whitespace-nowrap"
            >
              <Eraser className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          </div>
        </div>
      </div>

      {/* Body: Full Copy-Paste Script Editor OR Beat Breakdown */}
      {editorMode === "full" ? (
        <div
          className="p-5 sm:p-6"
          onDragOver={(e) => {
            if (e.dataTransfer?.types?.includes("Files")) {
              e.preventDefault();
              setIsDraggingFile(true);
            }
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={(e) => {
            setIsDraggingFile(false);
            const file = e.dataTransfer?.files?.[0];
            if (file) {
              e.preventDefault();
              void loadImportedFile(file);
            }
          }}
        >
          <label htmlFor="full-script-textarea" className="sr-only">
            Full narration script
          </label>
          <textarea
            ref={fullTextareaRef}
            id="full-script-textarea"
            value={scriptText}
            onChange={(e) => onChangeScriptText(e.target.value)}
            onPaste={(e) => {
              if (!scriptText.trim()) {
                const pasted = e.clipboardData?.getData("text");
                if (pasted?.trim()) {
                  e.preventDefault();
                  onChangeScriptText(pasted, { suggestTitleIfEmpty: true });
                }
              }
            }}
            rows={15}
            placeholder="Paste, drop a .txt/.md file, or type any Filipino, Taglish, or English script here...&#10;&#10;Separate paragraphs with a blank line to automatically generate beat cues and timed SRT captions."
            className={`w-full rounded-lg border p-4 text-[15px] leading-relaxed text-[#171715] placeholder:text-[#8A8882] focus:border-[#D94826] focus:bg-white focus:outline-none dark:text-[#F5F4EF] dark:placeholder:text-[#78756E] dark:focus:border-[#E85D3B] dark:focus:bg-[#1A1A18] ${
              isDraggingFile
                ? "border-[#D94826] bg-[#FDF3F0] dark:border-[#E85D3B] dark:bg-[#2C1814]"
                : "border-[#E5E3DC] bg-[#FAF9F6] dark:border-[#2E2E2A] dark:bg-[#141413]"
            }`}
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
            <span>
              {pasteHint ??
                "Paste or drop any script up to 8,000 characters. Blank lines automatically split into beats and SRT captions."}
            </span>
            <button
              type="button"
              onClick={onLoadSample}
              className="inline-flex items-center gap-1.5 font-medium text-[#5F5E5A] underline decoration-[#D4D1C7] underline-offset-4 transition-colors hover:text-[#D94826] hover:decoration-[#D94826] dark:text-[#A3A199] dark:decoration-[#3A3934] dark:hover:text-[#E85D3B] whitespace-nowrap"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Load Example</span>
            </button>
          </div>
        </div>
      ) : (
        <div>
          {timedBeats.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="text-sm font-medium text-[#171715] dark:text-[#F5F4EF]">
                No script entered yet
              </p>
              <p className="mt-1 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
                Paste your script in the editor, add a narration line, or load an example.
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onChangeEditorMode("full")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#171715] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2C2C28] dark:bg-[#E85D3B] dark:hover:bg-[#D94826]"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Paste a Script</span>
                </button>
                <button
                  type="button"
                  onClick={onAddBeat}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-4 py-2 text-xs font-medium text-[#171715] hover:bg-[#FAF9F6] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:bg-[#2A2925]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Beat</span>
                </button>
                <button
                  type="button"
                  onClick={onLoadSample}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#E5E3DC] bg-white px-4 py-2 text-xs font-medium text-[#5F5E5A] hover:bg-[#FAF9F6] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:bg-[#2A2925] dark:hover:text-[#F5F4EF]"
                >
                  <span>Load Example</span>
                </button>
              </div>
            </div>
          ) : (
            <ol
              data-testid="beat-list"
              className="divide-y divide-[#ECEAE4] dark:divide-[#2E2E2A]"
            >
              {timedBeats.map((beat, idx) => {
                const isActive = hasFullAudio && activeBeatIndex === idx;
                const isAuditioning = auditioningBeatIndex === idx;
                return (
                  <li
                    key={beat.id}
                    className={`group px-4 py-4 transition-colors duration-150 sm:px-6 ${
                      isActive
                        ? "bg-[#FDF3F0] dark:bg-[#2C1814]"
                        : "hover:bg-[#FAF9F6] dark:hover:bg-[#222220]"
                    }`}
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-4">
                      {/* Beat Index & Timecode */}
                      <div className="flex items-center justify-between sm:w-14 sm:shrink-0 sm:flex-col sm:items-start sm:pt-1">
                        <div className="flex items-baseline gap-2 sm:flex-col sm:gap-0.5">
                          <span
                            className={`font-mono text-xs font-semibold tabular-nums ${
                              isActive
                                ? "text-[#D94826] dark:text-[#E85D3B]"
                                : "text-[#8A8882] dark:text-[#78756E]"
                            }`}
                          >
                            {String(beat.index).padStart(2, "0")}
                          </span>
                          <button
                            type="button"
                            onClick={() => hasFullAudio && onSeekToBeat(beat)}
                            disabled={!hasFullAudio}
                            title={
                              hasFullAudio
                                ? `Jump playback to ${formatTimecode(beat.startSeconds)}`
                                : "Estimated cue time"
                            }
                            className={`text-left font-mono text-[11px] tabular-nums ${
                              hasFullAudio
                                ? "text-[#5F5E5A] underline decoration-[#D4D1C7] underline-offset-2 hover:text-[#D94826] dark:text-[#A3A199] dark:decoration-[#3A3934] dark:hover:text-[#E85D3B]"
                                : "text-[#8A8882] dark:text-[#78756E] cursor-default"
                            }`}
                          >
                            {formatTimecode(beat.startSeconds)}
                          </button>
                        </div>

                        {/* Mobile-only compact actions */}
                        <div className="flex items-center gap-1.5 sm:hidden">
                          <button
                            type="button"
                            onClick={() => onAuditionBeat(beat)}
                            disabled={isGeneratingFull || auditioningBeatIndex !== null}
                            aria-label={`Audition beat ${beat.index}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5E3DC] bg-white px-2.5 text-xs font-medium text-[#171715] hover:border-[#171715] disabled:opacity-45 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF]"
                          >
                            {isAuditioning ? (
                              <Loader2
                                className="h-3.5 w-3.5 animate-spin text-[#D94826]"
                                aria-hidden="true"
                              />
                            ) : (
                              <Play className="h-3.5 w-3.5 text-[#D94826]" aria-hidden="true" />
                            )}
                            <span>Audition</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveBeat(idx)}
                            aria-label={`Remove beat ${beat.index}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#8A8882] hover:bg-[#F2F0EA] hover:text-[#DC2626] dark:hover:bg-[#2A2925]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      {/* Auto-growing Editable Beat Text */}
                      <div className="min-w-0 flex-1">
                        <label htmlFor={`beat-input-${beat.index}`} className="sr-only">
                          Beat {beat.index} script text
                        </label>
                        <AutoGrowTextarea
                          id={`beat-input-${beat.index}`}
                          value={beat.text}
                          onChange={(val) => onUpdateBeatText(idx, val)}
                          className="block w-full resize-none overflow-hidden rounded-md bg-transparent px-1.5 py-0.5 text-[15px] leading-relaxed text-[#171715] focus:bg-white focus:outline-2 focus:outline-[#D94826] dark:text-[#F5F4EF] dark:focus:bg-[#141413] dark:focus:outline-[#E85D3B]"
                        />
                        <div className="mt-1 flex items-center gap-2 px-1.5 text-[11px] text-[#8A8882] dark:text-[#78756E]">
                          <span className="font-mono tabular-nums">
                            {beat.wordCount} {beat.wordCount === 1 ? "word" : "words"}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {formatTimecode(beat.startSeconds)} – {formatTimecode(beat.endSeconds)}
                          </span>
                        </div>
                      </div>

                      {/* Desktop per-beat actions */}
                      <div className="hidden sm:flex items-center gap-1.5 pt-0.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => onAuditionBeat(beat)}
                          disabled={isGeneratingFull || auditioningBeatIndex !== null}
                          aria-label={`Audition beat ${beat.index}`}
                          title={`Audition beat ${beat.index}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#E5E3DC] bg-white px-2.5 text-xs font-medium text-[#171715] transition-colors hover:border-[#171715] hover:bg-[#FAF9F6] disabled:cursor-not-allowed disabled:opacity-45 dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#F5F4EF] dark:hover:border-[#F5F4EF] dark:hover:bg-[#2A2925] whitespace-nowrap"
                        >
                          {isAuditioning ? (
                            <Loader2
                              className="h-3.5 w-3.5 animate-spin text-[#D94826]"
                              aria-hidden="true"
                            />
                          ) : (
                            <Play className="h-3.5 w-3.5 text-[#D94826]" aria-hidden="true" />
                          )}
                          <span>Audition</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onRemoveBeat(idx)}
                          aria-label={`Remove beat ${beat.index}`}
                          title={`Remove beat ${beat.index}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#8A8882] transition-colors hover:bg-[#F2F0EA] hover:text-[#DC2626] dark:hover:bg-[#2A2925]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          )}

          {/* Add Beat Footer */}
          {timedBeats.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ECEAE4] px-5 py-3.5 dark:border-[#2E2E2A] sm:px-6">
              <button
                type="button"
                onClick={onAddBeat}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#171715] transition-colors hover:text-[#D94826] dark:text-[#F5F4EF] dark:hover:text-[#E85D3B]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add narration beat</span>
              </button>
              <span className="text-xs text-[#8A8882] dark:text-[#78756E]">
                Audition any beat for a quick line preview
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
