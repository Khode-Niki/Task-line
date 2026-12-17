"use client";

import { motion } from "framer-motion";
import { Timer } from "lucide-react";
import { GlassCard } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatPersianPercent, toPersianDigits } from "@/lib/persian";
import {
  selectEfficiencyScore,
  useSettingsStore,
  useTasksStore,
  useWorkspaceStore,
} from "@/store";
import type { CategoryColorToken } from "@/types/schema";

const CATEGORY_PILL_STYLES: Record<CategoryColorToken, string> = {
  sky: "bg-sky-200/75 text-[#173056] border-white/70 hover:bg-sky-200/95",
  violet:
    "bg-purple-200/75 text-[#3b1f5e] border-white/70 hover:bg-purple-200/95",
  amber:
    "bg-amber-200/80 text-[#5c3412] border-white/70 hover:bg-amber-200/95",
  emerald:
    "bg-emerald-200/75 text-[#124536] border-white/70 hover:bg-emerald-200/95",
  rose: "bg-rose-200/78 text-[#5e1830] border-white/70 hover:bg-rose-200/95",
  cyan: "bg-cyan-200/78 text-[#0d3b4c] border-white/70 hover:bg-cyan-200/95",
};

export function FocusAndCategoriesColumn() {
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId);
  const tasks = useTasksStore((s) => s.tasks);
  const categories = useTasksStore((s) => s.categories);
  const selectedCategory = useTasksStore((s) => s.selectedCategory);
  const setSelectedCategory = useTasksStore((s) => s.setSelectedCategory);

  const focusWorkMinutes = useSettingsStore((s) => s.focusWorkMinutes);
  const focusBreakMinutes = useSettingsStore((s) => s.focusBreakMinutes);

  const focusScore = selectEfficiencyScore(tasks, activeWorkspaceId);

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - focusScore / 100);

  return (
    <div className="flex h-full flex-col gap-4">
      {/* Top Card: Focus & Efficiency ("تمرکز و بازدهی") */}
      <GlassCard variant="light" className="flex-1 items-center p-5 text-center">
        <h2 className="w-full text-center text-[15px] font-bold text-[#17203d]">
          تمرکز و بازدهی
        </h2>

        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-3">
          <motion.div
            whileHover={{ scale: 1.04 }}
            transition={{ type: "spring", stiffness: 320, damping: 22 }}
            className="flex items-center justify-center"
          >
            <div className="relative flex h-[116px] w-[116px] items-center justify-center">
              <svg
                viewBox="0 0 100 100"
                className="h-full w-full -rotate-90 drop-shadow-[0_6px_18px_rgba(139,92,246,0.4)]"
              >
                <defs>
                  <linearGradient
                    id="focusRingGrad"
                    x1="0%"
                    y1="0%"
                    x2="100%"
                    y2="100%"
                  >
                    <stop offset="0%" stopColor="#99F6E4" />
                    <stop offset="45%" stopColor="#93C5FD" />
                    <stop offset="100%" stopColor="#E9D5FF" />
                  </linearGradient>
                </defs>
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="rgba(30, 41, 78, 0.24)"
                  stroke="rgba(255,255,255,0.42)"
                  strokeWidth="8"
                />
                <motion.circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="url(#focusRingGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  initial={false}
                  animate={{ strokeDashoffset: dashOffset }}
                  transition={{ type: "spring", stiffness: 120, damping: 20 }}
                />
              </svg>
              <span
                dir="ltr"
                className="absolute text-xl font-extrabold text-white drop-shadow-[0_1px_8px_rgba(15,23,42,0.36)]"
              >
                {formatPersianPercent(focusScore)}
              </span>
            </div>
          </motion.div>

          <span className="inline-flex items-center gap-1 rounded-full border border-white/50 bg-white/28 px-2.5 py-0.5 text-[10.5px] font-bold text-[#1a2442]/85">
            <Timer className="h-3 w-3 text-[#1a2442]/75" />
            <span>
              {toPersianDigits(focusWorkMinutes)} /{" "}
              {toPersianDigits(focusBreakMinutes)} دقیقه
            </span>
          </span>
        </div>
      </GlassCard>

      {/* Bottom Card: Interactive Categories ("دسته‌بندی‌ها") */}
      <GlassCard variant="light" className="justify-between p-4">
        <div className="mb-3 flex items-center justify-between gap-1">
          <h2 className="w-full text-center text-[15px] font-bold text-[#17203d]">
            دسته‌بندی‌ها
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {categories.map((category) => {
            const isSelected = selectedCategory === category.name;
            const countInWorkspace = tasks.filter(
              (t) =>
                t.workspaceId === activeWorkspaceId &&
                t.category === category.name
            ).length;

            return (
              <motion.button
                key={category.id}
                type="button"
                whileHover={{ y: -1, scale: 1.03 }}
                whileTap={{ scale: 0.94 }}
                onClick={() => setSelectedCategory(category.name)}
                title={`${category.name} (${toPersianDigits(countInWorkspace)} کار)`}
                aria-pressed={isSelected}
                className={cn(
                  "flex min-h-[44px] cursor-pointer items-center justify-center truncate rounded-full border px-2.5 text-xs font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.75)] transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 md:min-h-[36px]",
                  CATEGORY_PILL_STYLES[category.colorToken],
                  isSelected &&
                    "ring-2 ring-white shadow-[0_6px_18px_rgba(56,189,248,0.45)]"
                )}
              >
                <span className="truncate">{category.name}</span>
              </motion.button>
            );
          })}
        </div>
      </GlassCard>
    </div>
  );
}
