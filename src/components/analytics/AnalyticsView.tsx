"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, Download, User as UserIcon, Users } from "lucide-react";
import {
  GlassButton,
  GlassPanel,
  GlassSegmentedControl,
  type SegmentedOption,
} from "@/components/ui";
import {
  computeAnalyticsSnapshot,
  exportAnalyticsCsv,
  type AnalyticsRange,
  type AnalyticsScope,
} from "@/lib/analytics";
import { cn } from "@/lib/cn";
import {
  getTaskAssigneeIds,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import { AnalyticsKpiGrid } from "./AnalyticsKpiGrid";
import { BreakdownBarsCard } from "./BreakdownBarsCard";
import { CategoryDonutChart } from "./CategoryDonutChart";
import { CompletionAreaChart } from "./CompletionAreaChart";
import { ProductivityHeatmap } from "./ProductivityHeatmap";
import { TeamWorkloadSection } from "./TeamWorkloadSection";

const RANGE_OPTIONS: readonly SegmentedOption<AnalyticsRange>[] = [
  { value: "7d", label: "۷ روز گذشته" },
  { value: "30d", label: "۳۰ روز گذشته" },
  { value: "year", label: "امسال" },
] as const;

export function AnalyticsView() {
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const currentUserId = useWorkspaceStore((s) => s.currentUserId);
  const usersById = useWorkspaceStore((s) => s.usersById);

  const [scope, setScope] = useState<AnalyticsScope>(
    activeWorkspace.type === "team" ? "team" : "personal"
  );

  const tasks = useTasksStore((s) => s.tasks);
  const categories = useTasksStore((s) => s.categories);
  const showToast = useUIStore((s) => s.showToast);

  const snapshot = useMemo(
    () =>
      computeAnalyticsSnapshot({
        tasks,
        categories,
        workspace: activeWorkspace,
        currentUserId,
        range,
        scope,
      }),
    [tasks, categories, activeWorkspace, currentUserId, range, scope]
  );

  const handleExportCsv = () => {
    const workspaceTasks = tasks.filter(
      (t) => t.workspaceId === activeWorkspace.id
    );
    const exportList =
      scope === "team"
        ? workspaceTasks
        : workspaceTasks.filter(
            (t) =>
              getTaskAssigneeIds(t).includes(currentUserId) ||
              t.creatorId === currentUserId
          );

    exportAnalyticsCsv({
      tasks: exportList,
      usersById,
      workspaceName: activeWorkspace.name,
    });
    showToast("گزارش عملکرد (CSV) با موفقیت دانلود شد");
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="آمار و گزارش عملکرد"
      className="flex flex-1 flex-col gap-4"
    >
      {/* 1. Top Filter & Export Bar */}
      <GlassPanel variant="dark" className="flex flex-col gap-3.5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Title */}
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300/85 to-purple-400/85 text-[#131d3b] shadow-[0_4px_14px_rgba(103,232,249,0.35)]">
              <BarChart3 className="h-4.5 w-4.5 stroke-[2.3]" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold text-white sm:text-xl">
                آمار و گزارش عملکرد
              </h2>
              <p className="text-[11px] text-white/60">
                تحلیل زنده پیشرفت کارها و تمرکز در «{activeWorkspace.name}»
              </p>
            </div>
          </div>

          {/* Scope Toggle + CSV Export */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-white/18 bg-white/8 p-1">
              <button
                type="button"
                onClick={() => setScope("personal")}
                className={cn(
                  "inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-all",
                  scope === "personal"
                    ? "glass-segmented-active text-[#141d38]"
                    : "text-white/75 hover:text-white"
                )}
              >
                <UserIcon className="h-3.5 w-3.5" />
                <span>عملکرد شخصی</span>
              </button>
              <button
                type="button"
                onClick={() => setScope("team")}
                className={cn(
                  "inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-lg px-3 text-xs font-bold transition-all",
                  scope === "team"
                    ? "glass-segmented-active text-[#141d38]"
                    : "text-white/75 hover:text-white"
                )}
              >
                <Users className="h-3.5 w-3.5" />
                <span>عملکرد تیم</span>
              </button>
            </div>

            <GlassButton
              variant="glow"
              size="sm"
              onClick={handleExportCsv}
              className="h-10 rounded-xl px-4 text-xs font-bold"
            >
              <Download className="h-3.5 w-3.5" />
              <span>خروجی گزارش (CSV)</span>
            </GlassButton>
          </div>
        </div>

        {/* Time-range Glass Segmented Switcher */}
        <GlassSegmentedControl
          options={RANGE_OPTIONS}
          value={range}
          onChange={setRange}
          layoutId="analytics-range-pill"
          ariaLabel="بازه زمانی گزارش"
        />
      </GlassPanel>

      {/* 2. Top 4 KPI Summary Cards */}
      <AnalyticsKpiGrid snapshot={snapshot} range={range} />

      {/* 3. Main Visual Charts Grid (Area + Category Donut) */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <CompletionAreaChart data={snapshot.areaSeries} />
        </div>
        <div className="xl:col-span-5">
          <CategoryDonutChart
            slices={snapshot.categorySlices}
            totalTasks={snapshot.totalTasks}
          />
        </div>
      </div>

      {/* 4. Priority/Horizon Breakdown + 12-Week Productivity Heatmap */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <BreakdownBarsCard
            priorityRows={snapshot.priorityRows}
            horizonRows={snapshot.horizonRows}
          />
        </div>
        <div className="xl:col-span-6">
          <ProductivityHeatmap weeks={snapshot.heatmapWeeks} />
        </div>
      </div>

      {/* 5. Team Workload Leaderboard + Smart Insight Banner */}
      <TeamWorkloadSection snapshot={snapshot} />
    </motion.section>
  );
}
