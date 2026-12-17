"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/store";
import type { TaskHorizon } from "@/types/schema";
import { DailyCard } from "./DailyCard";
import { FocusAndCategoriesColumn } from "./FocusAndCategoriesColumn";
import { MonthlyCard } from "./MonthlyCard";
import { WeeklyCard } from "./WeeklyCard";

const GRID_TRACKS_BY_TIMEFRAME: Record<TaskHorizon, string> = {
  daily: "xl:grid-cols-[1.34fr_1.04fr_1.12fr_0.76fr]",
  weekly: "xl:grid-cols-[1.06fr_1.34fr_1.1fr_0.76fr]",
  monthly: "xl:grid-cols-[1.06fr_1.04fr_1.4fr_0.76fr]",
};

/**
 * Responsive RTL Bento-Grid Container:
 * Smoothly shifts grid-template-columns via CSS without Framer `layout` scale
 * fighting so circles, calendar cells, and 2px refraction borders stay razor-sharp.
 */
export function BentoGrid() {
  const activeTimeframe = useUIStore((s) => s.activeTimeframe);

  return (
    <section
      aria-label="نمای کلی برنامه‌ریزی"
      className={cn(
        "grid flex-1 grid-cols-1 gap-4 transition-[grid-template-columns] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] md:grid-cols-2",
        GRID_TRACKS_BY_TIMEFRAME[activeTimeframe]
      )}
    >
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.02 }}
        className="min-w-0"
      >
        <DailyCard />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.06 }}
        className="min-w-0"
      >
        <WeeklyCard />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.1 }}
        className="min-w-0"
      >
        <MonthlyCard />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.32, delay: 0.14 }}
        className="min-w-0"
      >
        <FocusAndCategoriesColumn />
      </motion.div>
    </section>
  );
}
