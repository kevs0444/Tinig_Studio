"use client";

import { useId, useMemo, useState } from "react";
import { formatCompactNumber } from "@/lib/metaInsightsCsv";
import type {
  AggregatedInsightPoint,
  InsightChartMode,
  InsightGranularity,
  StudioBrand,
} from "@/types";

interface InsightsChartProps {
  brand: StudioBrand;
  metric: string;
  points: AggregatedInsightPoint[];
  granularity: InsightGranularity;
  mode: InsightChartMode;
  showMovingAvg?: boolean;
  showAverageLine?: boolean;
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

export function InsightsChart({
  brand,
  metric,
  points: inputPoints,
  granularity,
  mode,
  showMovingAvg = false,
  showAverageLine = false,
}: InsightsChartProps) {
  const gradientId = useId().replace(/:/g, "");
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const isPixelCortex = brand === "pixel_cortex";
  const accentHex = isPixelCortex ? "#7C3AED" : "#D94826";
  const accentSoftHex = isPixelCortex ? "#A78BFA" : "#F0785A";
  const maStrokeHex = isPixelCortex ? "#10B981" : "#0EA5E9";
  const unitSingular =
    granularity === "monthly" ? "month" : granularity === "weekly" ? "week" : "day";
  const maWindow = granularity === "daily" ? 7 : 3;

  const chartModel = useMemo(() => {
    if (inputPoints.length === 0) return null;
    const rawMax = Math.max(...inputPoints.map((r) => r.value), 0);
    const yMax = computeNiceMax(rawMax);
    const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
      value: Math.round(yMax * ratio),
      y: PAD.top + PLOT_H - ratio * PLOT_H,
    }));

    const meanVal =
      inputPoints.reduce((acc, p) => acc + p.value, 0) / Math.max(inputPoints.length, 1);
    const meanY = PAD.top + PLOT_H - (yMax > 0 ? Math.max(0, meanVal / yMax) : 0) * PLOT_H;

    const peakIdx = inputPoints.reduce(
      (best, row, idx) => (row.value >= inputPoints[best].value ? idx : best),
      0
    );

    const stepX = inputPoints.length > 1 ? PLOT_W / (inputPoints.length - 1) : 0;
    const bandW = PLOT_W / Math.max(inputPoints.length, 1);

    const points = inputPoints.map((point, idx) => {
      const x =
        mode === "bar"
          ? PAD.left + idx * bandW + bandW / 2
          : inputPoints.length === 1
            ? PAD.left + PLOT_W / 2
            : PAD.left + idx * stepX;
      const ratio = yMax > 0 ? Math.max(0, point.value / yMax) : 0;
      const y = PAD.top + PLOT_H - ratio * PLOT_H;
      const prevVal = idx > 0 ? inputPoints[idx - 1].value : null;
      const delta = prevVal !== null ? Math.round((point.value - prevVal) * 100) / 100 : null;
      const startWin = Math.max(0, idx - maWindow + 1);
      const slice = inputPoints.slice(startWin, idx + 1);
      const maVal = slice.reduce((acc, item) => acc + item.value, 0) / slice.length;
      const maY = PAD.top + PLOT_H - (yMax > 0 ? Math.max(0, maVal / yMax) : 0) * PLOT_H;
      const maxBarW = Math.min(84, bandW * 0.64);
      const barW = Math.max(6, maxBarW);
      return {
        idx,
        point,
        x,
        y,
        maVal,
        maY,
        delta,
        barX: x - barW / 2,
        barW,
        barH: Math.max(point.value > 0 ? 2 : 0, PAD.top + PLOT_H - y),
      };
    });

    const linePath = points
      .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(" ");

    const maLinePath =
      points.length > 1
        ? points
            .map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.maY.toFixed(1)}`)
            .join(" ")
        : "";

    const baselineY = PAD.top + PLOT_H;
    const areaPath =
      points.length > 1
        ? `${linePath} L${points[points.length - 1].x.toFixed(1)},${baselineY.toFixed(
            1
          )} L${points[0].x.toFixed(1)},${baselineY.toFixed(1)} Z`
        : "";

    const maxLabels = granularity === "weekly" ? 6 : 7;
    const stride = Math.max(1, Math.ceil(inputPoints.length / maxLabels));
    const xLabelIndices = new Set<number>([0, inputPoints.length - 1]);
    for (let i = 0; i < inputPoints.length; i += stride) {
      xLabelIndices.add(i);
    }

    return {
      yMax,
      yTicks,
      meanVal,
      meanY,
      points,
      peakIdx,
      linePath,
      maLinePath,
      areaPath,
      baselineY,
      bandW,
      xLabelIndices,
    };
  }, [inputPoints, mode, granularity, maWindow]);

  if (!chartModel || inputPoints.length === 0) {
    return (
      <div className="flex h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[#D9D6CE] bg-[#FAF9F6] px-6 text-center dark:border-[#34342F] dark:bg-[#141412]">
        <p className="text-sm font-semibold text-[#171715] dark:text-[#F5F4EF]">
          No {metric} data in this date filter
        </p>
        <p className="mt-1 text-xs text-[#5F5E5A] dark:text-[#A3A199]">
          Try switching to All dates or drag and drop a Meta Business Suite CSV above.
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
      {/* Live Readout Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#ECEAE4] bg-[#FAF9F6] px-3.5 py-2 text-xs dark:border-[#2B2B27] dark:bg-[#141412]">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: accentHex }}
            aria-hidden="true"
          />
          <span className="font-mono font-semibold text-[#171715] dark:text-[#F5F4EF]">
            {activePoint.point.fullLabel}
          </span>
          <span className="text-[#5F5E5A] dark:text-[#A3A199]">·</span>
          <span className="font-mono text-sm font-bold tabular-nums text-[#171715] dark:text-[#F5F4EF]">
            {activePoint.point.value.toLocaleString()} {metric}
          </span>
          {granularity !== "daily" && (
            <span className="rounded bg-[#F3F2EE] px-1.5 py-0.5 font-mono text-[11px] text-[#5F5E5A] dark:bg-[#262622] dark:text-[#A3A199]">
              {activePoint.point.dayCount}d
            </span>
          )}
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
              {activePoint.delta.toLocaleString()} vs prev {unitSingular}
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-[#5F5E5A] dark:text-[#A3A199]">
          {isShowingPeakDefault
            ? `Showing peak ${unitSingular} · hover or tap any ${unitSingular}`
            : activePoint.point.sourceFile || "Synced"}
        </span>
      </div>

      {/* Responsive Interactive SVG Canvas */}
      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
          role="img"
          aria-label={`${isPixelCortex ? "Pixel Cortex" : "System Shapers"} ${granularity} ${metric} chart across ${inputPoints.length} ${unitSingular}s`}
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
              {chartModel.areaPath && (
                <path d={chartModel.areaPath} fill={`url(#fill-${gradientId})`} />
              )}
              {chartModel.points.length > 1 && (
                <path
                  d={chartModel.linePath}
                  fill="none"
                  stroke={accentHex}
                  strokeWidth="2.75"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              )}
              <line
                x1={activePoint.x}
                x2={activePoint.x}
                y1={PAD.top}
                y2={chartModel.baselineY}
                stroke={accentSoftHex}
                strokeWidth="1.25"
                strokeDasharray="4 4"
              />
              {chartModel.points.map((p) => {
                const isActive = p.idx === activeIdx;
                const isPeak = p.idx === chartModel.peakIdx;
                if (!isActive && !isPeak && inputPoints.length > 20) return null;
                return (
                  <circle
                    key={p.point.id}
                    cx={p.x}
                    cy={p.y}
                    r={isActive ? 5.5 : isPeak ? 4.5 : 3.5}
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
                  key={p.point.id}
                  x={p.barX}
                  y={p.y}
                  width={p.barW}
                  height={p.barH}
                  rx={Math.min(5, p.barW / 3)}
                  fill={accentHex}
                  fillOpacity={isActive ? 1 : 0.72}
                />
              );
            })}

          {/* Optional Average Reference Line */}
          {showAverageLine && inputPoints.length > 1 && (
            <g>
              <line
                x1={PAD.left}
                x2={CHART_WIDTH - PAD.right}
                y1={chartModel.meanY}
                y2={chartModel.meanY}
                stroke="#64748B"
                strokeWidth="1.25"
                strokeDasharray="6 4"
                strokeOpacity="0.8"
              />
              <text
                x={CHART_WIDTH - PAD.right}
                y={Math.max(PAD.top + 10, chartModel.meanY - 5)}
                textAnchor="end"
                className="fill-[#64748B] font-mono text-[10px] font-semibold dark:fill-[#94A3B8]"
              >
                avg {formatCompactNumber(chartModel.meanVal)}
              </text>
            </g>
          )}

          {/* Optional Rolling Moving Average Line */}
          {showMovingAvg && chartModel.maLinePath && (
            <path
              d={chartModel.maLinePath}
              fill="none"
              stroke={maStrokeHex}
              strokeWidth="2.2"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeOpacity="0.95"
            />
          )}

          {/* Legend pills inside chart wrapper */}
          {(showMovingAvg || showAverageLine) && (
            <g>
              {showMovingAvg && (
                <text
                  x={PAD.left + 4}
                  y={PAD.top - 8}
                  style={{ fill: maStrokeHex }}
                  className="font-mono text-[10px] font-semibold"
                >
                  — {maWindow}-{unitSingular === "day" ? "day" : "period"} rolling avg (
                  {formatCompactNumber(activePoint.maVal)})
                </text>
              )}
            </g>
          )}

          {/* X-axis period labels */}
          {chartModel.points.map((p) => {
            if (!chartModel.xLabelIndices.has(p.idx)) return null;
            return (
              <text
                key={`xl-${p.point.id}`}
                x={p.x}
                y={CHART_HEIGHT - 12}
                textAnchor={
                  inputPoints.length === 1
                    ? "middle"
                    : p.idx === 0 && mode !== "bar"
                      ? "start"
                      : p.idx === inputPoints.length - 1 && mode !== "bar"
                        ? "end"
                        : "middle"
                }
                className="fill-[#5F5E5A] font-mono text-[11px] dark:fill-[#A3A199]"
              >
                {p.point.label}
              </text>
            );
          })}

          {/* Invisible interactive hover/tap bands per period */}
          {chartModel.points.map((p) => {
            const halfBand =
              mode === "bar" || inputPoints.length === 1
                ? chartModel.bandW / 2
                : Math.max(8, PLOT_W / Math.max(inputPoints.length - 1, 1) / 2);
            const rx = Math.max(PAD.left, p.x - halfBand);
            const rw = Math.min(CHART_WIDTH - PAD.right - rx, halfBand * 2);
            return (
              <rect
                key={`hit-${p.point.id}`}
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
