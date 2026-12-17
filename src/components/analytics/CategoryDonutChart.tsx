"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { PieChart } from "lucide-react";
import { GlassCard } from "@/components/ui";
import type { CategorySlice } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { formatPersianPercent, toPersianDigits } from "@/lib/persian";
import type { CategoryColorToken } from "@/types/schema";

interface CategoryDonutChartProps {
  slices: CategorySlice[];
  totalTasks: number;
}

const SLICE_STROKE_HEX: Record<CategoryColorToken, string> = {
  sky: "#7DD3FC",
  violet: "#C4B5FD",
  amber: "#FCD34D",
  emerald: "#6EE7B7",
  rose: "#FDA4AF",
  cyan: "#67E8F9",
};

const DOT_BG_CLASS: Record<CategoryColorToken, string> = {
  sky: "bg-sky-300 shadow-[0_0_8px_rgba(125,211,252,0.8)]",
  violet: "bg-purple-300 shadow-[0_0_8px_rgba(196,181,253,0.8)]",
  amber: "bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.8)]",
  emerald: "bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.8)]",
  rose: "bg-rose-300 shadow-[0_0_8px_rgba(253,164,175,0.8)]",
  cyan: "bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.8)]",
};

export function CategoryDonutChart({
  slices,
  totalTasks,
}: CategoryDonutChartProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const nonZeroSlices = slices.filter((s) => s.count > 0);
  const sum = nonZeroSlices.reduce((acc, s) => acc + s.count, 0) || 1;

  let cumulativeFraction = 0;
  const segments = nonZeroSlices.map((slice) => {
    const fraction = slice.count / sum;
    const gapPx = nonZeroSlices.length > 1 ? 5 : 0;
    const arcLength = Math.max(4, fraction * circumference - gapPx);
    const dashOffset = -(cumulativeFraction * circumference);
    cumulativeFraction += fraction;
    return { slice, arcLength, dashOffset };
  });

  const hoveredSlice = hoveredId
    ? slices.find((s) => s.id === hoveredId) ?? null
    : null;

  return (
    <GlassCard
      variant="dark"
      edgeGlint="violet-top"
      className="h-full justify-between p-5 sm:p-6"
    >
      <div className="mb-4 flex items-center gap-2">
        <PieChart className="h-4.5 w-4.5 text-purple-200" />
        <div>
          <h3 className="text-base font-extrabold text-white">
            تفکیک بر اساس دسته‌بندی
          </h3>
          <p className="text-[11px] text-white/60">
            سهم هر دسته‌بندی از کل کارهای ثبت‌شده
          </p>
        </div>
      </div>

      <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* Glowing Multi-Segment SVG Donut */}
        <div className="relative flex h-[158px] w-[158px] shrink-0 items-center justify-center">
          <svg
            viewBox="0 0 150 150"
            className="h-full w-full -rotate-90 drop-shadow-[0_6px_22px_rgba(125,211,252,0.28)]"
          >
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="rgba(255,255,255,0.04)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="14"
            />
            {segments.map(({ slice, arcLength, dashOffset }) => {
              const isHovered = hoveredId === slice.id;
              return (
                <motion.circle
                  key={slice.id}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={SLICE_STROKE_HEX[slice.colorToken]}
                  strokeWidth={isHovered ? 17 : 14}
                  strokeLinecap="round"
                  strokeDasharray={`${arcLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  initial={{ opacity: 0 }}
                  animate={{
                    opacity: hoveredId && !isHovered ? 0.38 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                  className="cursor-pointer transition-all"
                  onMouseEnter={() => setHoveredId(slice.id)}
                  onMouseLeave={() => setHoveredId(null)}
                />
              );
            })}
          </svg>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
            {hoveredSlice ? (
              <>
                <span
                  dir="ltr"
                  className="text-xl font-extrabold text-white"
                >
                  {formatPersianPercent(hoveredSlice.percent)}
                </span>
                <span className="mt-0.5 max-w-[85px] truncate text-[11px] font-bold text-cyan-200">
                  {hoveredSlice.name}
                </span>
              </>
            ) : (
              <>
                <span className="text-2xl font-extrabold text-white">
                  {toPersianDigits(totalTasks)}
                </span>
                <span className="mt-0.5 text-[10.5px] font-medium text-white/65">
                  کل کارها
                </span>
              </>
            )}
          </div>
        </div>

        {/* Interactive Legend */}
        <div className="flex w-full min-w-0 flex-1 flex-col gap-2">
          {slices.map((slice) => {
            const isHovered = hoveredId === slice.id;
            return (
              <div
                key={slice.id}
                onMouseEnter={() => setHoveredId(slice.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition-all",
                  isHovered
                    ? "border-white/30 bg-white/14"
                    : "border-white/10 bg-white/[0.04] hover:bg-white/[0.09]"
                )}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "h-2.5 w-2.5 shrink-0 rounded-full",
                      DOT_BG_CLASS[slice.colorToken]
                    )}
                  />
                  <span className="truncate font-bold text-white">
                    {slice.name}
                  </span>
                  <span className="text-[10.5px] text-white/55">
                    ({toPersianDigits(slice.count)})
                  </span>
                </div>

                <span
                  dir="ltr"
                  className="shrink-0 font-extrabold text-cyan-100"
                >
                  {formatPersianPercent(slice.percent)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </GlassCard>
  );
}
