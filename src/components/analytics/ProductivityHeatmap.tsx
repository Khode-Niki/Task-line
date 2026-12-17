"use client";

import { useState } from "react";
import { CalendarCheck2 } from "lucide-react";
import { GlassCard } from "@/components/ui";
import type { HeatmapCell } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { JALALI_WEEKDAY_SHORT } from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";

interface ProductivityHeatmapProps {
  weeks: HeatmapCell[][];
}

const HEATMAP_LEVEL_CLASSES: Record<HeatmapCell["level"], string> = {
  0: "border-white/10 bg-white/[0.06] hover:border-white/30",
  1: "border-purple-300/28 bg-purple-400/24 hover:border-purple-200/60",
  2: "border-indigo-200/38 bg-gradient-to-br from-purple-400/42 to-sky-400/35 hover:border-cyan-200/70",
  3: "border-cyan-200/55 bg-gradient-to-br from-sky-300/60 to-purple-400/55 shadow-[0_0_10px_rgba(103,232,249,0.35)]",
  4: "border-white/85 bg-gradient-to-br from-cyan-200 via-sky-300 to-purple-400 shadow-[0_0_14px_rgba(103,232,249,0.75)]",
};

export function ProductivityHeatmap({ weeks }: ProductivityHeatmapProps) {
  const [hoveredCell, setHoveredCell] = useState<HeatmapCell | null>(null);

  return (
    <GlassCard variant="dark" className="h-full justify-between p-5 sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <CalendarCheck2 className="h-4.5 w-4.5 text-cyan-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              نقشه حرارتی فعالیت
            </h3>
            <p className="text-[11px] text-white/60">
              شدت تکمیل کارهای روزانه در {toPersianDigits(weeks.length)} هفته گذشته
            </p>
          </div>
        </div>

        {/* Live Hover Readout Pill */}
        <div className="min-h-[26px]">
          {hoveredCell ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-200/40 bg-cyan-300/16 px-3 py-1 text-[11px] font-bold text-cyan-50 backdrop-blur-md">
              <span>{hoveredCell.label}</span>
              <span>•</span>
              <span>
                {toPersianDigits(hoveredCell.completedCount)} امتیاز فعالیت
              </span>
            </span>
          ) : (
            <span className="text-[11px] text-white/50">
              نشانگر را روی هر روز نگه دارید
            </span>
          )}
        </div>
      </div>

      {/* 12-Week × 7-Day Translucent Glass Grid */}
      <div className="no-scrollbar overflow-x-auto pb-1">
        <div className="inline-flex min-w-[360px] w-full items-start gap-2.5">
          {/* Weekday Labels Column (شنبه تا جمعه) */}
          <div className="grid shrink-0 grid-rows-7 gap-1.5 pt-0.5 text-center">
            {JALALI_WEEKDAY_SHORT.map((letter) => (
              <span
                key={letter}
                className="flex h-5 w-5 items-center justify-center text-[10px] font-bold text-white/60 sm:h-6"
              >
                {letter}
              </span>
            ))}
          </div>

          {/* 12 Week Columns */}
          <div className="grid flex-1 grid-cols-12 gap-1.5">
            {weeks.map((weekCol, weekIdx) => (
              <div key={weekIdx} className="grid grid-rows-7 gap-1.5">
                {weekCol.map((cell) => (
                  <button
                    key={cell.dateKey}
                    type="button"
                    onMouseEnter={() => setHoveredCell(cell)}
                    onFocus={() => setHoveredCell(cell)}
                    onClick={() => setHoveredCell(cell)}
                    onMouseLeave={() => setHoveredCell(null)}
                    aria-label={`${cell.label}: ${toPersianDigits(cell.completedCount)} فعالیت`}
                    className={cn(
                      "h-5 w-full min-w-[18px] cursor-pointer rounded-[6px] border transition-all duration-150 hover:scale-110 sm:h-6",
                      HEATMAP_LEVEL_CLASSES[cell.level]
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Intensity Legend */}
      <div className="mt-4 flex items-center justify-between border-t border-white/12 pt-3 text-[11px] text-white/60">
        <span>روزهای پیاپی با فعالیت مداوم</span>
        <div className="flex items-center gap-1.5">
          <span>کم</span>
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span
              key={lvl}
              className={cn(
                "h-3.5 w-3.5 rounded-[4px] border",
                HEATMAP_LEVEL_CLASSES[lvl]
              )}
            />
          ))}
          <span>زیاد</span>
        </div>
      </div>
    </GlassCard>
  );
}
