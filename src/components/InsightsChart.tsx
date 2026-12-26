"use client";

import { useId, useMemo, useState } from "react";
import {
  formatCompactNumber,
  formatShortDateLabel,
} from "@/lib/metaInsightsCsv";
import type { InsightChartMode, PageInsightRow, StudioBrand } from "@/types";

interface InsightsChartProps {
  brand: StudioBrand;
  metric: string;
  rows: PageInsightRow[];
  mode: InsightChartMode;
}

const CHART_WIDTH = 880;
const CHART_HEIGHT = 300;
const PAD = { top: 24, right: 20, bottom: 38, left: 56 };
const PLOT_W = CHART_WIDTH - PAD.left - PAD.right;
const PLOT_H = CHART_HEIGHT - PAD.top - PAD.bottom;

function computeNiceMax(maxVal: number): number {
  if (maxVal <= 0) return 10;
  const magnitude = Math.pow(10, Math.floor(Math.log10(maxVal)));
  const normalized = maxVal / magnitude;
  if (normalized <= 1.2) return Math.ceil(maxVal / (magnitude / 5)) * (magnitude / 5);
  if (normalized <= 2) return 2 * magnitude;
  if (normalized <= 5) return Math.ceil(normalized) * magnitude;
  return Math.ceil(normalized / 2) * 2 * magnitude;
}

export function InsightsChart({ brand, metric, rows, mode }: InsightsChartProps) {
  const gradientId = useId().replace(/:/g, "");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const isPixelCortex = brand === "pixel_cortex";
  const accentHex = isPixelCortex ? "#7C3AED" : "#D94826";
  const accentSoftHex = isPixelCortex ? "#A78BFA" : "#F0785A";

  const chartModel = useMemo(() => {
    if (rows.length === 0) return null;
    const rawMax = Math.max(...rows.map((r) => r.value), 0);
    const yMax = computeNiceMax(rawMax);
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      value: Math.round(yMax * ratio),
      y: PAD.top + PLOT_H - ratio * PLOT_H,
    }));

    const peakIdx = rows.reduce(
      (best, row, idx) => (row.value >= rows[best].value ? idx : best),
      0
    );

    const stepX = rows.length > 1 ? PLOT_W / (rows.length - 1) : 0;
    const bandW = PLOT_W / Math.max(rows.length, 1);

    const points = rows.map((row, idx) => {
      const x =
        mode === "bar"
          ? PAD.left + idx * bandW + bandW / 2
          : rows.length === 1
            ? PAD.left + PLOT_W / 2
            : PAD.left + idx * stepX;
      const ratio = yMax > 0 ? Math.max(0, row.value / yMax) : 0;
      const y = PAD.top + PLOT_H - ratio * PLOT_H;
      const prevVal = idx > 0 ? rows[idx - 1].value : null;
      const delta = prevVal !== null ? row.value - prevVal : null;
      return {
        idx,
        row,
        x,
        y,
        delta,
        barX: PAD.left + idx * bandW + Math.max(1.5, bandW * 0.16),
        barW: Math.max(4, bandW * 0.68),
        barH: Math.max(row.value > 0 ? 2 : 0, PAD.top + PLOT_H - y),
      };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");

    const baselineY = PAD.top + PLOT_H;
    const areaPath =
      points.length > 0
        ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${baselineY.toFixed(
            1
          )} L${points[0].x.toFixed(1)},${baselineY.toFixed(1)} Z`
        : "";

    const maxLabels = 7;
    const stride = Math.max(1, Math.ceil(rows.length / maxLabels));
    const xLabelIndices = new Set<number>([0, rows.length - 1]);
    for (let i = 0; i < rows.length; i += stride) {
      xLabelIndices.add(i);
    }

    return {
      yMax,
      yTicks,
      points,
      peakIdx,
      linePath,
      areaPath,
      baselineY,
      bandW,
      xLabelIndices,
    };
  }, [rows, mode]);

  if (!chartModel || rows.length === 0) {
    return (
      <div className="flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D9D6CE] bg-[#FAF9F6] px-6 text-center dark:border-[#34342F] dark:bg-[#141412]">
        <p className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
          No {metric} data in this range yet
        </p>
        <p className="mt-1 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
          Drag and drop a Meta Business Suite CSV above to populate this chart.
        </p>
      </div>
    );
  }

  const activeIdx =
    hoveredIdx !== null && hoveredIdx >= 0 && hoveredIdx < chartModel.points.length
      ? hoveredIdx
      : chartModel.peakIdx;
  const activePoint = chartModel.points[activeIdx];
  const isShowingPeakDefault = hoveredIdx === null;

  return (
    <div className="flex flex-col gap-3">
      {/* Live Readout Strip (never clips on narrow screens) */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2 text-xs dark:border-[#2B2B27] dark:bg-[#141412]">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: accentHex }}
            aria-hidden="true"
          />
          <span className="font-mono font-semibold text-[#171715] dark:text-[#F5F4EF]">
            {formatShortDateLabel(activePoint.row.date)} ({activePoint.row.date})
          </span>
          <span className="text-[#5F5E5A] dark:text-[#A3A199]">·</span>
          <span className="font-mono text-sm font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
            {activePoint.row.value.toLocaleString()} {metric}
          </span>
          {activePoint.delta !== null && (
            <span
              className={`rounded px-1.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                activePoint.delta > 0
                  ? "bg-[#DCFCE7] text-[#166534] dark:bg-[#14532D]/40 dark:text-[#86EFAC]"
                  : activePoint.delta < 0
                    ? "bg-[#FEE2E2] text-[#991B1B] dark:bg-[#451A1A]/50 dark:text-[#FCA5A5]"
                    : "bg-[#F3F2EE] text-[#5F5E5A] dark:bg-[#262622] dark:text-[#A3A199]"
              }`}
            >
              {activePoint.delta > 0 ? "+" : ""}
              {activePoint.delta.toLocaleString()} vs prev day
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
          {isShowingPeakDefault ? "Showing peak day · hover or tap any day" : activePoint.row.sourceFile || "Synced"}
        </span>
      </div>

      {/* Responsive Interactive SVG Canvas */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          role="img"
          aria-label={`${isPixelCortex ? "Pixel Cortex" : "System Shapers"} ${metric} chart across ${rows.length} days`}
          className="h-[270px] w-full min-w-[540px] select-none sm:h-[300px]"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          <defs>
            <linearGradient id={`fill-${gradientId}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentHex} stopOpacity="0.28" />
              <stop offset="100%" stopColor={accentHex} stopOpacity="0.02" />
            </linearGradient>
          </defs>

          {/* Horizontal Y gridlines + labels */}
          {chartModel.yTicks.map((tick, i) => (
            <g key={i}>
              <line
                x1={PAD.left}
                x2={CHART_WIDTH - PAD.right}
                y1={tick.y}
                y2={tick.y}
                stroke="currentColor"
                strokeOpacity={i === 0 ? 0.22 : 0.09}
                strokeDasharray={i === 0 ? undefined : "3 4"}
                className="text-[#5F5E5A] dark:text-[#A3A199]"
              />
              <text
                x={PAD.left - 10}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-[#5F5E5A] font-mono text-[11px] dark:fill-[#A3A199]"
              >
                {formatCompactNumber(tick.value)}
              </text>
            </g>
          ))}

          {/* Mode: Area / Line */}
          {mode === "area" && (
            <>
              <path d={chartModel.areaPath} fill={`url(#fill-${gradientId})`} />
              <path
                d={chartModel.linePath}
                fill="none"
                stroke={accentHex}
                strokeWidth="2.75"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
              {/* Active crosshair */}
              <line
                x1={activePoint.x}
                x2={activePoint.x}
                y1={PAD.top}
                y2={chartModel.baselineY}
                stroke={accentSoftHex}
                strokeWidth="1.25"
                strokeDasharray="4 4"
              />
              {/* Data point circles */}
              {chartModel.points.map((p) => {
                const isActive = p.idx === activeIdx;
                const isPeak = p.idx === chartModel.peakIdx;
                if (!isActive && !isPeak && rows.length > 20) return null;
                return (
                  <circle
                    key={p.row.id}
                    cx={p.x}
                    cy={p.y}
                    r={isActive ? 5.5 : isPeak ? 4 : 3}
                    fill={isActive ? accentHex : "#FFFFFF"}
                    stroke={accentHex}
                    strokeWidth={isActive ? 2.5 : 2}
                  />
                );
              })}
            </>
          )}

          {/* Mode: Bar */}
          {mode === "bar" &&
            chartModel.points.map((p) => {
              const isActive = p.idx === activeIdx;
              return (
                <rect
                  key={p.row.id}
                  x={p.barX}
                  y={p.y}
                  width={p.barW}
                  height={p.barH}
                  rx={Math.min(4, p.barW / 3)}
                  fill={accentHex}
                  fillOpacity={isActive ? 1 : 0.72}
                />
              );
            })}

          {/* X-axis date ticks */}
          {chartModel.points.map((p) => {
            if (!chartModel.xLabelIndices.has(p.idx)) return null;
            return (
              <text
                key={`xl-${p.row.id}`}
                x={p.x}
                y={CHART_HEIGHT - 12}
                textAnchor={
                  p.idx === 0
                    ? "start"
                    : p.idx === rows.length - 1
                      ? "end"
                      : "middle"
                }
                className="fill-[#5F5E5A] font-mono text-[11px] dark:fill-[#A3A199]"
              >
                {formatShortDateLabel(p.row.date)}
              </text>
            );
          })}

          {/* Invisible interactive hover/tap bands per day */}
          {chartModel.points.map((p) => {
            const halfBand =
              mode === "bar"
                ? chartModel.bandW / 2
                : Math.max(8, PLOT_W / Math.max(rows.length - 1, 1) / 2);
            const rx = Math.max(PAD.left, p.x - halfBand);
            const rw = Math.min(CHART_WIDTH - PAD.right - rx, halfBand * 2);
            return (
              <rect
                key={`hit-${p.row.id}`}
                x={rx}
                y={PAD.top}
                width={Math.max(rw, 6)}
                height={PLOT_H}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(p.idx)}
                onClick={() => setHoveredIdx(p.idx)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
