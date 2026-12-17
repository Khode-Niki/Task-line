"use client";

import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import { GlassCard } from "@/components/ui";
import type { BreakdownRow } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { formatPersianPercent, toPersianDigits } from "@/lib/persian";

interface BreakdownBarsCardProps {
  priorityRows: BreakdownRow[];
  horizonRows: BreakdownRow[];
}

const BAR_GRADIENTS: Record<BreakdownRow["accent"], string> = {
  rose: "from-rose-300 via-pink-400 to-fuchsia-400 shadow-[0_0_12px_rgba(251,113,133,0.6)]",
  sky: "from-sky-200 via-cyan-300 to-blue-400 shadow-[0_0_12px_rgba(56,189,248,0.6)]",
  emerald:
    "from-emerald-200 via-teal-300 to-cyan-300 shadow-[0_0_12px_rgba(52,211,153,0.55)]",
  cyan: "from-cyan-200 via-sky-300 to-purple-300 shadow-[0_0_12px_rgba(103,232,249,0.65)]",
  purple:
    "from-purple-200 via-violet-300 to-fuchsia-400 shadow-[0_0_12px_rgba(192,132,252,0.65)]",
  amber:
    "from-amber-200 via-orange-300 to-rose-300 shadow-[0_0_12px_rgba(251,191,36,0.55)]",
};

function BarGroup({
  title,
  rows,
}: {
  title: string;
  rows: BreakdownRow[];
}) {
  return (
    <div className="flex flex-col gap-3">
      <h4 className="text-xs font-bold text-cyan-100/90">{title}</h4>
      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.key} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-white/90">{row.label}</span>
              <div className="flex items-center gap-2 text-[11px]">
                <span className="text-white/60">
                  {toPersianDigits(row.done)} از {toPersianDigits(row.total)}
                </span>
                <span
                  dir="ltr"
                  className="min-w-[34px] text-left font-extrabold text-white"
                >
                  {formatPersianPercent(row.percent)}
                </span>
              </div>
            </div>

            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10 p-[1px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)]">
              <motion.div
                initial={false}
                animate={{ width: `${row.percent}%` }}
                transition={{ type: "spring", stiffness: 150, damping: 24 }}
                className={cn(
                  "relative h-full rounded-full bg-gradient-to-l",
                  BAR_GRADIENTS[row.accent]
                )}
              >
                <span
                  aria-hidden="true"
                  className="absolute inset-x-1 top-0 h-[1px] rounded-full bg-white/65"
                />
              </motion.div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BreakdownBarsCard({
  priorityRows,
  horizonRows,
}: BreakdownBarsCardProps) {
  return (
    <GlassCard variant="dark" className="h-full p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2 border-b border-white/12 pb-3.5">
        <BarChart3 className="h-4.5 w-4.5 text-cyan-200" />
        <div>
          <h3 className="text-base font-extrabold text-white">
            توزیع اولویت و افق زمانی
          </h3>
          <p className="text-[11px] text-white/60">
            مقایسه نرخ تکمیل بر اساس سطح اولویت و بازه‌های برنامه‌ریزی
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <BarGroup title="بر اساس اولویت" rows={priorityRows} />
        <BarGroup title="بر اساس افق زمانی" rows={horizonRows} />
      </div>
    </GlassCard>
  );
}
