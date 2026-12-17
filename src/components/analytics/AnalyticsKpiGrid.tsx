"use client";

import { motion } from "framer-motion";
import {
  CheckCircle2,
  Flame,
  Gauge,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { GlassCard } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatPersianPercent, toPersianDigits } from "@/lib/persian";
import type { AnalyticsRange, AnalyticsSnapshot } from "@/lib/analytics";

interface AnalyticsKpiGridProps {
  snapshot: AnalyticsSnapshot;
  range: AnalyticsRange;
}

const RANGE_COMPARISON_LABEL: Record<AnalyticsRange, string> = {
  "7d": "نسبت به هفته قبل",
  "30d": "نسبت به ماه قبل",
  year: "نسبت به سال قبل",
};

export function AnalyticsKpiGrid({ snapshot, range }: AnalyticsKpiGridProps) {
  const isPositiveTrend = snapshot.trendDeltaPercent >= 0;
  const TrendIcon = isPositiveTrend ? TrendingUp : TrendingDown;

  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {/* KPI 1: Completion Rate */}
      <GlassCard
        variant="dark"
        edgeGlint="cyan-right"
        className="justify-between gap-2.5 p-3.5 sm:gap-3 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-white/75">نرخ تکمیل کل</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-200/35 bg-cyan-300/18 text-cyan-200 shadow-[0_0_16px_rgba(103,232,249,0.3)]">
            <TrendingUp className="h-4.5 w-4.5" />
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span
            dir="ltr"
            className="text-3xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(103,232,249,0.35)]"
          >
            {formatPersianPercent(snapshot.completionRate)}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold",
              isPositiveTrend
                ? "border-emerald-300/40 bg-emerald-400/18 text-emerald-200"
                : "border-rose-300/40 bg-rose-400/18 text-rose-200"
            )}
          >
            <TrendIcon className="h-3 w-3" />
            <span dir="ltr">
              {isPositiveTrend ? "+" : ""}
              {formatPersianPercent(Math.abs(snapshot.trendDeltaPercent))}
            </span>
          </span>
          <span className="text-[10.5px] text-white/55">
            {RANGE_COMPARISON_LABEL[range]}
          </span>
        </div>
      </GlassCard>

      {/* KPI 2: Completed Tasks */}
      <GlassCard variant="dark" className="justify-between gap-2.5 p-3.5 sm:gap-3 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-white/75">
            کارهای انجام‌شده
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-200/35 bg-emerald-400/18 text-emerald-200 shadow-[0_0_16px_rgba(52,211,153,0.28)]">
            <CheckCircle2 className="h-4.5 w-4.5" />
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white">
            {toPersianDigits(snapshot.completedTasks)}
          </span>
          <span className="text-xs font-semibold text-white/60">
            از {toPersianDigits(snapshot.totalTasks)} کار
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-white/12">
          <motion.div
            initial={false}
            animate={{ width: `${snapshot.completionRate}%` }}
            transition={{ type: "spring", stiffness: 160, damping: 24 }}
            className="h-full rounded-full bg-gradient-to-l from-emerald-200 via-cyan-300 to-sky-300 shadow-[0_0_12px_rgba(52,211,153,0.65)]"
          />
        </div>
      </GlassCard>

      {/* KPI 3: Active Streak */}
      <GlassCard
        variant="dark"
        edgeGlint="violet-top"
        className="justify-between gap-2.5 p-3.5 sm:gap-3 sm:p-5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-white/75">زنجیره تداوم</span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-200/40 bg-gradient-to-br from-amber-400/25 to-rose-400/25 text-amber-200 shadow-[0_0_18px_rgba(251,191,36,0.35)]">
            <Flame className="h-4.5 w-4.5" />
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white">
            {toPersianDigits(snapshot.activeStreakDays)}
          </span>
          <span className="text-sm font-bold text-amber-200">روز پیاپی</span>
        </div>

        <p className="text-[11px] text-white/60">
          {snapshot.activeStreakDays >= 5
            ? "تداوم عالی! ریتم کاری شما کاملاً پایدار است"
            : "با تکمیل کارهای امروز زنجیره را ادامه دهید"}
        </p>
      </GlassCard>

      {/* KPI 4: Focus & Productivity Score */}
      <GlassCard variant="dark" className="justify-between gap-2.5 p-3.5 sm:gap-3 sm:p-5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-white/75">
            امتیاز تمرکز و بهره‌وری
          </span>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-purple-200/40 bg-purple-400/20 text-purple-200 shadow-[0_0_16px_rgba(192,132,252,0.35)]">
            <Gauge className="h-4.5 w-4.5" />
          </span>
        </div>

        <div className="flex items-baseline gap-2">
          <span className="text-3xl font-extrabold text-white drop-shadow-[0_2px_12px_rgba(192,132,252,0.4)]">
            {toPersianDigits(snapshot.focusScore)}
          </span>
          <span className="text-xs font-semibold text-white/60">
            از {toPersianDigits(100)}
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-white/12">
          <motion.div
            initial={false}
            animate={{ width: `${snapshot.focusScore}%` }}
            transition={{ type: "spring", stiffness: 160, damping: 24 }}
            className="h-full rounded-full bg-gradient-to-l from-cyan-200 via-purple-300 to-fuchsia-400 shadow-[0_0_14px_rgba(192,132,252,0.7)]"
          />
        </div>
      </GlassCard>
    </div>
  );
}
