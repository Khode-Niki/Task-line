"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, CheckCircle2, Pencil, Plus, Trash2 } from "lucide-react";
import { AvatarStack, GlassCard, StatusBadge } from "@/components/ui";
import { useLiveTodayJalali } from "@/hooks/useLiveTodayJalali";
import { cn } from "@/lib/cn";
import {
  getCurrentPersianWeekDays,
  getPersianWeekdayIndex,
  isSameJalaliDate,
  parseJalaliKey,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  selectFilteredTasks,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { Task, User } from "@/types/schema";

const SLOT_POSITIONS = [16, 48, 70, 86] as const;

function getNodeVisual(task: Task, slotIndex: number) {
  const isOrb = slotIndex < 2;
  if (task.status === "done") {
    return {
      isOrb,
      className: isOrb
        ? "h-5 w-5 border-white/85 bg-gradient-to-br from-cyan-200 via-sky-300 to-indigo-300 shadow-[0_0_18px_rgba(125,211,252,0.9)]"
        : "h-1.5 w-4.5 bg-gradient-to-r from-cyan-200 to-sky-300 shadow-[0_0_12px_rgba(103,232,249,0.85)]",
    };
  }
  if (task.priority === "high") {
    return {
      isOrb,
      className: isOrb
        ? "h-5 w-5 border-white/80 bg-gradient-to-br from-fuchsia-200 via-purple-300 to-rose-200 shadow-[0_0_18px_rgba(232,121,249,0.85)]"
        : "h-1.5 w-4.5 bg-gradient-to-r from-fuchsia-200 to-purple-300 shadow-[0_0_12px_rgba(216,180,254,0.8)]",
    };
  }
  return {
    isOrb,
    className: isOrb
      ? "h-4.5 w-4.5 border-white/65 bg-gradient-to-br from-purple-200/90 to-sky-200/80 shadow-[0_0_14px_rgba(196,181,253,0.75)]"
      : "h-1.5 w-4.5 bg-gradient-to-r from-purple-300 to-cyan-200 shadow-[0_0_10px_rgba(196,181,253,0.7)]",
  };
}

export function WeeklyCard() {
  const today = useLiveTodayJalali();
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId);
  const usersById = useWorkspaceStore((s) => s.usersById);
  const tasks = useTasksStore((s) => s.tasks);
  const selectedCategory = useTasksStore((s) => s.selectedCategory);
  const toggleTaskDone = useTasksStore((s) => s.toggleTaskDone);
  const deleteTask = useTasksStore((s) => s.deleteTask);

  const activeTimeframe = useUIStore((s) => s.activeTimeframe);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const selectedWeekDayIndex = useUIStore((s) => s.selectedWeekDayIndex);
  const setSelectedWeekDayIndex = useUIStore((s) => s.setSelectedWeekDayIndex);
  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const openEditTaskModal = useUIStore((s) => s.openEditTaskModal);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  const isFocused = activeTimeframe === "weekly";

  // Live current Persian week (شنبه تا جمعه) anchored to real Today
  const weekDays = useMemo(
    () => getCurrentPersianWeekDays(today, today),
    [today]
  );
  const todayWeekdayIndex = getPersianWeekdayIndex(today);

  // Live filtered workspace tasks across this week (Daily + Weekly + Monthly occurring this week)
  const workspaceFilteredTasks = useMemo(
    () =>
      selectFilteredTasks(tasks, {
        workspaceId: activeWorkspaceId,
        category: selectedCategory,
        searchQuery,
      }),
    [tasks, activeWorkspaceId, selectedCategory, searchQuery]
  );

  const dayBuckets = useMemo(
    () =>
      weekDays.map((day) => {
        const dayTasks = workspaceFilteredTasks.filter((t) => {
          const parsed = parseJalaliKey(t.dueDate);
          if (parsed) {
            return isSameJalaliDate(parsed, day.date);
          }
          return t.horizon === "weekly" && (t.weekDayIndex ?? 0) === day.index;
        });
        return { ...day, tasks: dayTasks };
      }),
    [weekDays, workspaceFilteredTasks]
  );

  const totalWeekTasksCount = useMemo(
    () => dayBuckets.reduce((sum, bucket) => sum + bucket.tasks.length, 0),
    [dayBuckets]
  );

  // Default strictly to Today's exact weekday column on initial load
  const effectiveSelectedIndex = selectedWeekDayIndex ?? todayWeekdayIndex;
  const selectedBucket =
    dayBuckets[effectiveSelectedIndex] ?? dayBuckets[todayWeekdayIndex];
  const isViewingToday = effectiveSelectedIndex === todayWeekdayIndex;

  return (
    <GlassCard
      variant="medium"
      edgeGlint="violet-top"
      highlighted={isFocused}
      className={cn(
        "h-full min-h-[395px] justify-between p-5 sm:p-6",
        !isFocused && "opacity-[0.94] hover:opacity-100"
      )}
    >
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">هفتگی</h2>

          <div className="flex items-center gap-1.5">
            {selectedBucket && (
              <motion.button
                key={selectedBucket.id}
                type="button"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => setSelectedWeekDayIndex(todayWeekdayIndex)}
                title={isViewingToday ? "امروز" : "بازگشت به امروز"}
                className={cn(
                  "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md transition-colors",
                  isViewingToday
                    ? "border-cyan-200/45 bg-cyan-300/18 text-white"
                    : "border-white/25 bg-white/12 text-white/90 hover:border-cyan-200/50 hover:bg-white/20"
                )}
              >
                {isViewingToday && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.95)]"
                  />
                )}
                <span>
                  {selectedBucket.label} • {selectedBucket.shortDate}
                </span>
              </motion.button>
            )}

            <button
              type="button"
              onClick={() =>
                openCreateTaskModal("weekly", {
                  dueDate: selectedBucket?.key,
                })
              }
              title="افزودن کار هفتگی"
              aria-label="افزودن کار هفتگی"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white/85 transition-all hover:border-cyan-200/50 hover:bg-white/20 hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* 7-Day Interactive Persian Timeline Matrix */}
        <div className="relative mt-1 flex flex-1 flex-col justify-center">
          {/* Weekday Headers (شنبه تا جمعه) with persistent Today indicator dot */}
          <div className="mb-3 grid grid-cols-7 gap-0.5 text-center">
            {dayBuckets.map((day) => {
              const isSelected = effectiveSelectedIndex === day.index;
              const hasTasks = day.tasks.length > 0;
              return (
                <button
                  key={day.id}
                  type="button"
                  onClick={() => setSelectedWeekDayIndex(day.index)}
                  title={
                    day.isToday
                      ? `امروز — ${day.label} ${day.shortDate}`
                      : `${day.label} ${day.shortDate}`
                  }
                  className={cn(
                    "relative flex min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-lg px-0 py-1 text-[8.5px] font-medium tracking-tighter transition-all 2xl:text-[10px]",
                    isSelected
                      ? "bg-white/22 font-bold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
                      : day.isToday
                        ? "bg-cyan-300/12 font-bold text-cyan-100 hover:bg-cyan-300/20"
                        : "text-white/80 hover:bg-white/10 hover:text-white",
                    !hasTasks && !day.isToday && !isSelected && "opacity-55"
                  )}
                >
                  <span className="max-w-full truncate">{day.label}</span>
                  {day.isToday && (
                    <span
                      aria-label="امروز"
                      className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.95)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Glowing Matrix Area */}
          <div className="relative h-[164px] w-full">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 flex flex-col justify-between py-4"
            >
              <div className="h-px w-full bg-white/10" />
              <div className="h-px w-full bg-white/15" />
              <div className="h-px w-full bg-white/10" />
            </div>

            <div className="relative grid h-full grid-cols-7 gap-0.5">
              {dayBuckets.map((day, dayIdx) => {
                const isSelected = effectiveSelectedIndex === day.index;
                const hasTasks = day.tasks.length > 0;

                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => setSelectedWeekDayIndex(day.index)}
                    aria-label={`${day.isToday ? "امروز " : ""}${day.label}، ${toPersianDigits(day.tasks.length)} وظیفه`}
                    className="group relative flex h-full cursor-pointer flex-col items-center rounded-xl focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-cyan-200/60"
                  >
                    {/* Subtle persistent Today column glow when another day is selected */}
                    {day.isToday && !isSelected && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0.5 inset-y-0 rounded-xl border border-cyan-300/28 bg-cyan-300/[0.06]"
                      />
                    )}

                    {isSelected && (
                      <motion.span
                        layoutId="weekly-day-beam"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        aria-hidden="true"
                        className="absolute inset-x-0.5 inset-y-0 rounded-xl border border-white/25 bg-gradient-to-b from-cyan-200/20 via-purple-300/15 to-transparent backdrop-blur-[2px]"
                      />
                    )}

                    {/* Vertical Timeline Rail */}
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute inset-y-2 w-px transition-colors",
                        isSelected || day.isToday
                          ? "bg-gradient-to-b from-cyan-200/75 via-white/35 to-transparent"
                          : "bg-gradient-to-b from-white/18 via-white/12 to-transparent group-hover:from-white/35"
                      )}
                    />

                    {/* Subtle ambient top anchor when day has no tasks */}
                    {!hasTasks && (
                      <span
                        style={{ top: "16%" }}
                        className="absolute z-10 h-3.5 w-3.5 -translate-y-1/2 rounded-full border border-white/20 bg-white/14"
                      />
                    )}

                    {/* Dynamic Task Nodes from Actual Tasks on That Day */}
                    {day.tasks.slice(0, 4).map((task, slotIdx) => {
                      const pos =
                        SLOT_POSITIONS[
                          (dayIdx + slotIdx) % SLOT_POSITIONS.length
                        ];
                      const visual = getNodeVisual(task, slotIdx);
                      return (
                        <motion.span
                          key={task.id}
                          layout
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{
                            scale: isSelected ? 1.12 : 1,
                            opacity: 1,
                          }}
                          whileHover={{ scale: 1.24 }}
                          transition={{
                            type: "spring",
                            stiffness: 360,
                            damping: 22,
                          }}
                          style={{ top: `${pos}%` }}
                          title={task.title}
                          className={cn(
                            "absolute z-10 -translate-y-1/2 rounded-full",
                            visual.isOrb && "border",
                            visual.className
                          )}
                        />
                      );
                    })}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive Selected Weekday Tasks Drawer */}
          <AnimatePresence mode="wait">
            {selectedBucket && (
              <motion.div
                key={selectedBucket.id}
                initial={{ opacity: 0, height: 0, marginTop: 0 }}
                animate={{ opacity: 1, height: "auto", marginTop: 10 }}
                exit={{ opacity: 0, height: 0, marginTop: 0 }}
                transition={{ duration: 0.22 }}
                className="overflow-hidden"
              >
                <div className="flex max-h-[146px] flex-col gap-1.5 overflow-y-auto rounded-xl border border-white/20 bg-white/10 p-2.5 text-[11px] text-white/90 backdrop-blur-md">
                  <div className="flex items-center justify-between border-b border-white/12 pb-1 text-[10px]">
                    <span className="flex items-center gap-1.5 font-bold text-white/90">
                      <span>
                        {selectedBucket.label}، {selectedBucket.shortDate}
                      </span>
                      {selectedBucket.isToday && (
                        <span className="rounded-full border border-cyan-200/45 bg-cyan-300/20 px-1.5 py-0.2 text-[9px] font-extrabold text-cyan-100">
                          امروز
                        </span>
                      )}
                    </span>
                    <span className="text-white/65">
                      {toPersianDigits(selectedBucket.tasks.length)} کار
                    </span>
                  </div>

                  {selectedBucket.tasks.length > 0 ? (
                    selectedBucket.tasks.map((task) => {
                      const isDone = task.status === "done";
                      const members = getTaskAssigneeIds(task)
                        .map((id) => usersById[id])
                        .filter((u): u is User => Boolean(u));
                      return (
                        <div
                          key={task.id}
                          className="flex items-center justify-between gap-2 rounded-lg px-1.5 py-1.5 hover:bg-white/10"
                        >
                          <div className="flex min-w-0 flex-1 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleTaskDone(task.id)}
                              aria-label={`تغییر تکمیل ${task.title}`}
                              className={cn(
                                "flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full border",
                                isDone
                                  ? "border-cyan-200 bg-cyan-300/80 text-slate-900"
                                  : "border-white/35 bg-white/10 text-transparent"
                              )}
                            >
                              <Check className="h-2.5 w-2.5 stroke-[3]" />
                            </button>

                            <button
                              type="button"
                              onClick={() => openTaskDrawer(task.id)}
                              className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-1 text-right"
                            >
                              <span
                                className={cn(
                                  "w-full truncate font-medium",
                                  isDone && "text-white/55 line-through"
                                )}
                              >
                                {task.title}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <StatusBadge status={task.status} />
                                {members.length > 0 && (
                                  <AvatarStack
                                    users={members}
                                    max={3}
                                    size="xs"
                                  />
                                )}
                              </div>
                            </button>
                          </div>

                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditTaskModal(task.id)}
                              aria-label={`ویرایش ${task.title}`}
                              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded text-white/70 hover:bg-white/15 hover:text-white"
                            >
                              <Pencil className="h-2.5 w-2.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteTask(task.id)}
                              aria-label={`حذف ${task.title}`}
                              className="flex h-5 w-5 cursor-pointer items-center justify-center rounded text-white/70 hover:bg-rose-500/30 hover:text-rose-100"
                            >
                              <Trash2 className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="flex items-center justify-between px-1 py-0.5 text-white/70">
                      <span>برنامه‌ای برای {selectedBucket.label} ثبت نشده</span>
                      <button
                        type="button"
                        onClick={() =>
                          openCreateTaskModal("weekly", {
                            dueDate: selectedBucket.key,
                          })
                        }
                        className="cursor-pointer font-bold text-cyan-200 hover:text-white"
                      >
                        + افزودن
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Summary Footer (100% Live Count) */}
      <div className="mt-4 flex items-center justify-center gap-2 border-t border-white/15 pt-4 text-xs font-medium text-white/92">
        <CheckCircle2 className="h-4 w-4 text-cyan-200" />
        <span>
          {toPersianDigits(totalWeekTasksCount)} وظیفه در این هفته
        </span>
      </div>
    </GlassCard>
  );
}
