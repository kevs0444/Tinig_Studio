"use client";

import { useRef, useState } from "react";
import { Check, Copy, FileSpreadsheet, FileText, X } from "lucide-react";
import { downloadTextFile, downloadXlsxFile, type XlsxSheet } from "@/lib/xlsxExport";

export interface ChartActionBarProps {
  /** Human-readable chart title used in preview header & accessibility labels */
  label: string;
  /** Lazily builds AI-friendly Markdown text when copying or opening preview */
  getAiText: () => string;
  /** Base filename (without extension) for CSV / Excel downloads */
  fileSlug: string;
  /** Optional CSV builder for one-click CSV export */
  getCsv?: () => string;
  /** Optional Excel workbook sheets builder for one-click .xlsx export */
  getXlsxSheets?: () => XlsxSheet[];
  /** Compact spacing for tighter card headers */
  compact?: boolean;
}

export async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to execCommand fallback
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "true");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    ta.style.pointerEvents = "none";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

export function ChartActionBar({
  label,
  getAiText,
  fileSlug,
  getCsv,
  getXlsxSheets,
  compact = false,
}: ChartActionBarProps) {
  const [copied, setCopied] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewText, setPreviewText] = useState("");
  const textRef = useRef<HTMLTextAreaElement | null>(null);

  const handleCopy = async () => {
    const text = previewOpen && previewText ? previewText : getAiText();
    const ok = await copyTextWithFallback(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleTogglePreview = () => {
    if (!previewOpen) {
      setPreviewText(getAiText());
      setPreviewOpen(true);
    } else {
      setPreviewOpen(false);
    }
  };

  const handleSelectAll = () => {
    textRef.current?.focus();
    textRef.current?.select();
  };

  const handleCsv = () => {
    if (!getCsv) return;
    downloadTextFile(`${fileSlug}.csv`, getCsv(), "text/csv;charset=utf-8;");
  };

  const handleExcel = () => {
    if (!getXlsxSheets) return;
    downloadXlsxFile(`${fileSlug}.xlsx`, getXlsxSheets());
  };

  const btnBase = compact
    ? "inline-flex items-center gap-1 rounded-md border border-[#E5E3DC] bg-white px-2 py-1 font-mono text-[10px] font-semibold text-[#5F5E5A] transition-colors hover:border-[#171715] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:border-[#F5F4EF] dark:hover:text-[#F5F4EF]"
    : "inline-flex items-center gap-1 rounded-lg border border-[#E5E3DC] bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-[#5F5E5A] transition-colors hover:border-[#171715] hover:text-[#171715] dark:border-[#2E2E2A] dark:bg-[#222220] dark:text-[#A3A199] dark:hover:border-[#F5F4EF] dark:hover:text-[#F5F4EF]";

  return (
    <>
      <div className="inline-flex flex-wrap items-center gap-1" role="group" aria-label={`Export and copy ${label}`}>
        <button
          type="button"
          onClick={() => void handleCopy()}
          title={`Copy AI-friendly Markdown for ${label}`}
          className={`${btnBase} ${
            copied
              ? "!border-[#16A34A] !bg-[#F0FDF4] !text-[#166534] dark:!border-[#22C55E] dark:!bg-[#14532D]/40 dark:!text-[#86EFAC]"
              : ""
          }`}
        >
          {copied ? (
            <Check className="h-3 w-3" aria-hidden="true" />
          ) : (
            <Copy className="h-3 w-3" aria-hidden="true" />
          )}
          {copied ? "Copied!" : "Copy AI"}
        </button>

        <button
          type="button"
          onClick={handleTogglePreview}
          title={`Show copy-paste text preview for ${label}`}
          className={`${btnBase} ${
            previewOpen
              ? "!border-[#171715] !bg-[#F3F2EE] !text-[#171715] dark:!border-[#F5F4EF] dark:!bg-[#2E2E2A] dark:!text-[#F5F4EF]"
              : ""
          }`}
        >
          <FileText className="h-3 w-3" aria-hidden="true" />
          Text
        </button>

        {getCsv && (
          <button
            type="button"
            onClick={handleCsv}
            title={`Download ${label} as CSV`}
            className={btnBase}
          >
            CSV
          </button>
        )}

        {getXlsxSheets && (
          <button
            type="button"
            onClick={handleExcel}
            title={`Download ${label} as Excel (.xlsx)`}
            className={btnBase}
          >
            <FileSpreadsheet className="h-3 w-3 text-[#16A34A]" aria-hidden="true" />
            Excel
          </button>
        )}
      </div>

      {previewOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`AI-friendly text for ${label}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={() => setPreviewOpen(false)}
        >
          <div
            className="flex max-h-[85vh] w-full max-w-3xl flex-col rounded-xl border border-[#E5E3DC] bg-white shadow-xl dark:border-[#2E2E2A] dark:bg-[#1A1A18]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E5E3DC] px-4 py-3 dark:border-[#2E2E2A]">
              <div>
                <h3 className="text-sm font-bold text-[#171715] dark:text-[#F5F4EF]">
                  AI-Ready Text — {label}
                </h3>
                <p className="text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
                  Clean Markdown formatted for ChatGPT, Gemini, or Claude. Click Copy AI or select and copy manually.
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleSelectAll}
                  className={btnBase}
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={() => void handleCopy()}
                  className={`${btnBase} ${
                    copied
                      ? "!border-[#16A34A] !bg-[#F0FDF4] !text-[#166534]"
                      : "!border-[#171715] !bg-[#171715] !text-white dark:!bg-[#F5F4EF] dark:!text-[#171715]"
                  }`}
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? "Copied!" : "Copy AI"}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  aria-label="Close text preview"
                  className="rounded-lg p-1.5 text-[#5F5E5A] hover:bg-[#F3F2EE] hover:text-[#171715] dark:text-[#A3A199] dark:hover:bg-[#262622]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4">
              <textarea
                ref={textRef}
                readOnly
                value={previewText}
                rows={18}
                className="h-full w-full resize-none rounded-lg border border-[#E5E3DC] bg-[#FAF9F6] p-3 font-mono text-xs leading-relaxed text-[#171715] focus:outline-none dark:border-[#2E2E2A] dark:bg-[#141412] dark:text-[#F5F4EF]"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
