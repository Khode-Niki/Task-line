"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Activity } from "lucide-react";
import { GlassCard } from "@/components/ui";
import type { AreaChartPoint } from "@/lib/analytics";
import { toPersianDigits } from "@/lib/persian";

interface CompletionAreaChartProps {
  data: AreaChartPoint[];
}

interface Coord {
  x: number;
  y: number;
}

/** Smooth cubic Bezier path through points */
function buildSmoothLinePath(points: Coord[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;

  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = p1.y + (p2.y - p0.y) / 6;
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = p2.y - (p3.y - p1.y) / 6;

    path += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return path;
}

function buildSmoothAreaPath(points: Coord[], baselineY: number): string {
  if (points.length === 0) return "";
  const line = buildSmoothLinePath(points);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L ${last.x.toFixed(1)} ${baselineY} L ${first.x.toFixed(1)} ${baselineY} Z`;
}

export function CompletionAreaChart({ data }: CompletionAreaChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const width = 640;
  const height = 225;
  const padTop = 24;
  const padBottom = 34;
  const padLeft = 28;
  const padRight = 28;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;
  const baselineY = padTop + chartH;

  const maxVal = Math.max(
    6,
    ...data.flatMap((d) => [d.created, d.completed])
  );
  const yCeiling = Math.ceil(maxVal * 1.18);

  const stepX = data.length > 1 ? chartW / (data.length - 1) : 0;

  // Plot RTL chronologically from right to left (index 0 on visual right)
  const createdPts: Coord[] = data.map((pt, idx) => ({
    x: width - padRight - idx * stepX,
    y: baselineY - (pt.created / yCeiling) * chartH,
  }));

  const completedPts: Coord[] = data.map((pt, idx) => ({
    x: width - padRight - idx * stepX,
    y: baselineY - (pt.completed / yCeiling) * chartH,
  }));

  const createdLine = buildSmoothLinePath(createdPts);
  const createdArea = buildSmoothAreaPath(createdPts, baselineY);
  const completedLine = buildSmoothLinePath(completedPts);
  const completedArea = buildSmoothAreaPath(completedPts, baselineY);

  const hoveredPoint = hoveredIndex !== null ? data[hoveredIndex] : null;
  const hoveredX =
    hoveredIndex !== null ? createdPts[hoveredIndex]?.x ?? width / 2 : 0;

  return (
    <GlassCard
      variant="dark"
      edgeGlint="cyan-right"
      className="h-full justify-between p-5 sm:p-6"
    >
      {/* Card Header + Legend */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Activity className="h-4.5 w-4.5 text-cyan-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              روند تکمیل کارها
            </h3>
            <p className="text-[11px] text-white/60">
              مقایسه کارهای ایجادشده و تکمیل‌شده در بازه انتخابی
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-semibold">
          <span className="inline-flex items-center gap-1.5 text-cyan-100">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)]" />
            <span>تکمیل‌شده</span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-purple-100">
            <span className="h-2.5 w-2.5 rounded-full bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.9)]" />
            <span>ایجادشده</span>
          </span>
        </div>
      </div>

      {/* Glowing SVG Area Chart */}
      <div className="relative w-full">
        {/* Floating Frosted Glass Tooltip */}
        {hoveredPoint && hoveredIndex !== null && (
          <div
            style={{
              left: `${Math.max(14, Math.min(86, (hoveredX / width) * 100))}%`,
            }}
            className="pointer-events-none absolute top-1 z-20 -translate-x-1/2 rounded-2xl border border-white/30 bg-[#151e3a]/92 px-3.5 py-2 text-[11px] text-white shadow-[0_14px_34px_rgba(6,10,24,0.75)] backdrop-blur-xl"
          >
            <p className="mb-1 text-center font-extrabold text-cyan-100">
              {hoveredPoint.label}
            </p>
            <div className="flex items-center gap-3 whitespace-nowrap">
              <span className="text-purple-200">
                ایجاد: <strong>{toPersianDigits(hoveredPoint.created)}</strong>
              </span>
              <span className="text-cyan-200">
                تکمیل:{" "}
                <strong>{toPersianDigits(hoveredPoint.completed)}</strong>
              </span>
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-[220px] w-full overflow-visible sm:h-[245px]"
          onMouseLeave={() => setHoveredIndex(null)}
        >
          <defs>
            <linearGradient id="areaCreatedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C084FC" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#818CF8" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="areaCompletedFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#67E8F9" stopOpacity="0.46" />
              <stop offset="65%" stopColor="#818CF8" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#C084FC" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="strokeCompleted" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#C084FC" />
              <stop offset="50%" stopColor="#67E8F9" />
              <stop offset="100%" stopColor="#A5F3FC" />
            </linearGradient>
            <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal subtle dashed gridlines */}
          {[0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = baselineY - ratio * chartH;
            return (
              <line
                key={ratio}
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="rgba(255,255,255,0.1)"
                strokeDasharray="4 5"
              />
            );
          })}

          {/* Baseline */}
          <line
            x1={padLeft}
            y1={baselineY}
            x2={width - padRight}
            y2={baselineY}
            stroke="rgba(255,255,255,0.18)"
          />

          {/* Created Area & Spline */}
          <motion.path
            d={createdArea}
            fill="url(#areaCreatedFill)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.45 }}
          />
          <motion.path
            d={createdLine}
            fill="none"
            stroke="#C084FC"
            strokeWidth="2.2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />

          {/* Completed Area & Glowing Cyan-Purple Spline */}
          <motion.path
            d={completedArea}
            fill="url(#areaCompletedFill)"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.55 }}
          />
          <motion.path
            d={completedLine}
            fill="none"
            stroke="url(#strokeCompleted)"
            strokeWidth="3"
            strokeLinecap="round"
            filter="url(#neonGlow)"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.75, ease: "easeOut" }}
          />

          {/* Hover Vertical Crosshair */}
          {hoveredIndex !== null && (
            <line
              x1={hoveredX}
              y1={padTop}
              x2={hoveredX}
              y2={baselineY}
              stroke="rgba(165,243,252,0.5)"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          )}

          {/* Interactive Data Points & Invisible Hit Columns */}
          {data.map((pt, idx) => {
            const cPt = createdPts[idx];
            const dPt = completedPts[idx];
            const isHovered = hoveredIndex === idx;
            const colW = Math.max(36, stepX || 80);

            return (
              <g key={pt.id}>
                <circle
                  cx={cPt.x}
                  cy={cPt.y}
                  r={isHovered ? 5.5 : 3.2}
                  fill="#C084FC"
                  stroke="#fff"
                  strokeWidth={isHovered ? 2 : 1}
                  className="transition-all duration-150"
                />
                <circle
                  cx={dPt.x}
                  cy={dPt.y}
                  r={isHovered ? 6.5 : 4}
                  fill="#67E8F9"
                  stroke="#fff"
                  strokeWidth={isHovered ? 2.2 : 1.2}
                  filter={isHovered ? "url(#neonGlow)" : undefined}
                  className="transition-all duration-150"
                />

                {/* X-axis Persian Labels */}
                <text
                  x={dPt.x}
                  y={height - 10}
                  textAnchor="middle"
                  fill={isHovered ? "#A5F3FC" : "rgba(255,255,255,0.72)"}
                  fontSize="11"
                  fontWeight={isHovered ? "700" : "500"}
                >
                  {pt.label}
                </text>

                {/* Hover & Touch target rectangle */}
                <rect
                  x={dPt.x - colW / 2}
                  y={padTop}
                  width={colW}
                  height={chartH + 20}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIndex(idx)}
                  onClick={() =>
                    setHoveredIndex((prev) => (prev === idx ? null : idx))
                  }
                />
              </g>
            );
          })}
        </svg>
      </div>
    </GlassCard>
  );
}
