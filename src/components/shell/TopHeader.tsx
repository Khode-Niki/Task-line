"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, Users, X } from "lucide-react";
import { useLiveTodayJalali } from "@/hooks/useLiveTodayJalali";
import { formatJalaliFullLabel } from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";
import {
  AvatarStack,
  GlassSegmentedControl,
  type SegmentedOption,
} from "@/components/ui";
import {
  selectRemainingTasksCount,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { TaskHorizon } from "@/types/schema";
import { NotificationBell } from "./NotificationBell";

const TIMEFRAME_OPTIONS: readonly SegmentedOption<TaskHorizon>[] = [
  { value: "daily", label: "روزانه" },
  { value: "weekly", label: "هفتگی" },
  { value: "monthly", label: "ماهانه" },
] as const;

export function TopHeader() {
  const today = useLiveTodayJalali();
  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const tasks = useTasksStore((s) => s.tasks);
  const selectedCategory = useTasksStore((s) => s.selectedCategory);
  const setSelectedCategory = useTasksStore((s) => s.setSelectedCategory);

  const activeNav = useUIStore((s) => s.activeNav);
  const activeTimeframe = useUIStore((s) => s.activeTimeframe);
  const setActiveTimeframe = useUIStore((s) => s.setActiveTimeframe);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const setMobileSidebarOpen = useUIStore((s) => s.setMobileSidebarOpen);
  const openWorkspaceModal = useUIStore((s) => s.openWorkspaceModal);

  const firstName = currentUser.name.split(" ")[0] ?? currentUser.name;
  const remainingCount = selectRemainingTasksCount(tasks, activeWorkspace.id);
  const hasActiveFilter = Boolean(selectedCategory || searchQuery.trim());

  const isTeamWorkspace = activeWorkspace.type === "team";

  return (
    <section className="flex flex-col gap-5">
      {/* Greeting Row + Notification Bell + Team Members */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col items-start gap-2">
          <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(15,23,42,0.28)] sm:text-[32px] sm:leading-tight">
            {isTeamWorkspace
              ? `${activeWorkspace.name}؛ برنامه‌ریزی امروز`
              : `سلام ${firstName}؛ برنامه‌ریزی امروز`}
          </h1>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="text-sm font-medium text-white/85">
              {formatJalaliFullLabel(today)}
            </span>

            <span className="inline-flex items-center gap-1 rounded-full border border-white/24 bg-[#1c2745]/45 px-3.5 py-1 text-xs font-medium text-white/95 backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.26)]">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={remainingCount}
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 5 }}
                  transition={{ duration: 0.16 }}
                  className="inline-block font-bold text-cyan-200"
                >
                  {toPersianDigits(remainingCount)}
                </motion.span>
              </AnimatePresence>
              <span>کار باقیمانده</span>
            </span>

            {isTeamWorkspace && (
              <button
                type="button"
                onClick={() => openWorkspaceModal("invite")}
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-white/14 py-0.5 pr-2.5 pl-1.5 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/24"
              >
                <Users className="h-3.5 w-3.5 text-cyan-200" />
                <span>
                  {toPersianDigits(activeWorkspace.members.length)} عضو
                </span>
                <AvatarStack
                  users={activeWorkspace.members}
                  max={3}
                  size="xs"
                />
              </button>
            )}

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(null);
                  setSearchQuery("");
                }}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cyan-200/45 bg-cyan-300/20 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:bg-cyan-300/30"
              >
                <span>
                  فیلتر فعال
                  {selectedCategory ? `: ${selectedCategory}` : ""}
                  {searchQuery.trim() ? ` «${searchQuery.trim()}»` : ""}
                </span>
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {/* Left Header Actions: hidden on <md where MobileTopBar holds Bell & Avatar menu; visible on md+ */}
        <div className="hidden shrink-0 items-center gap-2 md:flex">
          <NotificationBell />

          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="باز کردن منوی کناری"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-white/25 bg-white/15 text-white backdrop-blur-xl transition-colors hover:bg-white/25 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* 3-Way Glass Segmented Control (shown on Dashboard & Tasks views) */}
      {activeNav !== "settings" &&
        activeNav !== "calendar" &&
        activeNav !== "analytics" &&
        activeNav !== "chat" && (
          <GlassSegmentedControl
            options={TIMEFRAME_OPTIONS}
            value={activeTimeframe}
            onChange={setActiveTimeframe}
            ariaLabel="فیلتر بازه زمانی کارها"
          />
        )}
    </section>
  );
}
