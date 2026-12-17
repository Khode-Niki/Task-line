"use client";

import { useMemo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { AvatarStack, GlassCard, StatusBadge } from "@/components/ui";
import { useLiveTodayJalali } from "@/hooks/useLiveTodayJalali";
import { cn } from "@/lib/cn";
import {
  formatJalaliKey,
  getJalaliMonthLength,
  getPersianWeekdayIndex,
  JALALI_MONTH_NAMES,
  JALALI_WEEKDAY_SHORT,
  parseJalaliKey,
} from "@/lib/jalali";
import { formatPersianPercent, toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  selectFilteredTasks,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { Task, User } from "@/types/schema";

type HeatmapLevel = 0 | 1 | 2 | 3 | 4;

const HEATMAP_STYLES: Record<HeatmapLevel, string> = {
  0: "border-white/20 bg-white/14 text-[#1c2747]/65 hover:bg-white/30",
  1: "border-white/35 bg-white/32 text-[#182342] hover:bg-white/48",
  2: "border-white/45 bg-sky-100/52 text-[#142548] hover:bg-sky-100/72",
  3: "border-white/55 bg-purple-200/62 text-[#26184a] hover:bg-purple-200/80",
  4: "border-white/95 bg-gradient-to-br from-cyan-200 via-sky-200 to-purple-300 text-[#131d3b] shadow-[0_0_14px_rgba(103,232,249,0.88)]",
};

function computeCellIntensity(dayTasks: Task[]): HeatmapLevel {
  if (dayTasks.length === 0) return 0;
  const doneCount = dayTasks.filter((t) => t.status === "done").length;
  const hasHigh = dayTasks.some((t) => t.priority === "high");
  if (doneCount >= 2 || (doneCount >= 1 && hasHigh)) return 4;
  if (doneCount >= 1) return 3;
  if (hasHigh || dayTasks.length >= 2) return 2;
  return 1;
}

export function MonthlyCard() {
  const today = useLiveTodayJalali();
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId);
  const usersById = useWorkspaceStore((s) => s.usersById);
  const tasks = useTasksStore((s) => s.tasks);
  const selectedCategory = useTasksStore((s) => s.selectedCategory);
  const toggleTaskDone = useTasksStore((s) => s.toggleTaskDone);
  const deleteTask = useTasksStore((s) => s.deleteTask);

  const activeTimeframe = useUIStore((s) => s.activeTimeframe);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const viewedMonthYear = useUIStore((s) => s.viewedMonthYear);
  const viewedMonthNumber = useUIStore((s) => s.viewedMonthNumber);
  const monthSlideDirection = useUIStore((s) => s.monthSlideDirection);
  const prevMonth = useUIStore((s) => s.prevMonth);
  const nextMonth = useUIStore((s) => s.nextMonth);
  const jumpToTodayMonth = useUIStore((s) => s.jumpToTodayMonth);
  const selectedCalendarDay = useUIStore((s) => s.selectedCalendarDay);
  const setSelectedCalendarDay = useUIStore((s) => s.setSelectedCalendarDay);
  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const openEditTaskModal = useUIStore((s) => s.openEditTaskModal);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  const isFocused = activeTimeframe === "monthly";
  const monthName = JALALI_MONTH_NAMES[viewedMonthNumber - 1] ?? "";
  const monthKey = `${viewedMonthYear}-${viewedMonthNumber}`;
  const totalDaysInMonth = getJalaliMonthLength(
    viewedMonthYear,
    viewedMonthNumber
  );
  // Accurate Persian weekday alignment (0 = شنبه .. 6 = جمعه) for day 1 of the month
  const startWeekdayOffset = getPersianWeekdayIndex({
    jy: viewedMonthYear,
    jm: viewedMonthNumber,
    jd: 1,
  });
  const isCurrentLiveMonth =
    viewedMonthYear === today.jy && viewedMonthNumber === today.jm;

  // Include all workspace tasks occurring in the viewed Jalali year + month (Daily + Weekly + Monthly)
  const filteredMonthTasks = useMemo(
    () =>
      selectFilteredTasks(tasks, {
        workspaceId: activeWorkspaceId,
        category: selectedCategory,
        searchQuery,
      }).filter((task) => {
        const parsed = parseJalaliKey(task.dueDate);
        return (
          parsed !== null &&
          parsed.jy === viewedMonthYear &&
          parsed.jm === viewedMonthNumber
        );
      }),
    [
      tasks,
      activeWorkspaceId,
      selectedCategory,
      searchQuery,
      viewedMonthYear,
      viewedMonthNumber,
    ]
  );

  const workspaceMonthTasks = useMemo(
    () =>
      tasks.filter((t) => {
        if (t.workspaceId !== activeWorkspaceId) return false;
        const parsed = parseJalaliKey(t.dueDate);
        return (
          parsed !== null &&
          parsed.jy === viewedMonthYear &&
          parsed.jm === viewedMonthNumber
        );
      }),
    [tasks, activeWorkspaceId, viewedMonthYear, viewedMonthNumber]
  );

  const completedCount = workspaceMonthTasks.filter(
    (t) => t.status === "done"
  ).length;
  const totalCount = workspaceMonthTasks.length;
  const completionPercent =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  // Full accurate Jalali calendar day cells for the viewed month (29, 30, or 31 days)
  const days = useMemo(
    () =>
      Array.from({ length: totalDaysInMonth }, (_, idx) => {
        const dayNum = idx + 1;
        const dayTasks = filteredMonthTasks.filter((t) => {
          const parsed = parseJalaliKey(t.dueDate);
          return parsed ? parsed.jd === dayNum : t.monthDay === dayNum;
        });
        return {
          day: dayNum,
          tasks: dayTasks,
          intensity: computeCellIntensity(dayTasks),
          isToday: isCurrentLiveMonth && dayNum === today.jd,
        };
      }),
    [totalDaysInMonth, filteredMonthTasks, isCurrentLiveMonth, today.jd]
  );

  // Default strictly to Today's exact day number in the current month;
  // when browsing another month, pick the busiest day or day 1.
  const busiestDay = useMemo(
    () => [...days].sort((a, b) => b.tasks.length - a.tasks.length)[0] ?? null,
    [days]
  );

  const effectiveDayNum =
    selectedCalendarDay !== null && selectedCalendarDay <= totalDaysInMonth
      ? selectedCalendarDay
      : isCurrentLiveMonth
        ? today.jd
        : busiestDay && busiestDay.tasks.length > 0
          ? busiestDay.day
          : 1;

  const selectedDayInfo =
    days.find((d) => d.day === effectiveDayNum) ?? days[0] ?? null;

  const isViewingTodayCell =
    isCurrentLiveMonth && effectiveDayNum === today.jd;

  const selectedDueDateKey = formatJalaliKey({
    jy: viewedMonthYear,
    jm: viewedMonthNumber,
    jd: effectiveDayNum,
  });

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - completionPercent / 100);

  return (
    <GlassCard
      variant="light"
      edgeGlint="prism-left"
      highlighted={isFocused}
      className={cn(
        "h-full min-h-[395px] p-5",
        !isFocused && "opacity-[0.96] hover:opacity-100"
      )}
    >
      {/* Card Header */}
      <div className="mb-3.5 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold text-[#17203d]">ماهانه</h2>

        <div className="flex items-center gap-1.5">
          {!isViewingTodayCell && (
            <button
              type="button"
              onClick={jumpToTodayMonth}
              title="بازگشت به امروز"
              className="cursor-pointer rounded-full border border-cyan-500/45 bg-cyan-300/45 px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#122142] shadow-[0_0_10px_rgba(56,189,248,0.35)] transition-all hover:bg-cyan-300/65 active:scale-95"
            >
              امروز
            </button>
          )}

          <button
            type="button"
            onClick={jumpToTodayMonth}
            title="رفتن به ماه و روز جاری"
            className="cursor-pointer rounded-full border border-white/55 bg-white/35 px-2.5 py-0.5 text-[11px] font-bold text-[#1d284a] transition-colors hover:bg-white/55"
          >
            {toPersianDigits(viewedMonthYear)}
          </button>

          <button
            type="button"
            onClick={() =>
              openCreateTaskModal("monthly", { dueDate: selectedDueDateKey })
            }
            title="افزودن هدف ماهانه"
            aria-label="افزودن هدف ماهانه"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/55 bg-white/35 text-[#17203d] transition-all hover:bg-white/60"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Nested Frosted Glass Sub-Panel */}
      <div className="glass-refraction-border glass-refraction-border-bright flex flex-1 flex-col gap-3 rounded-[18px] bg-white/22 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.58)] backdrop-blur-md">
        {/* Month Header & Navigation Arrows */}
        <div className="flex items-center justify-between text-[#1c2544]">
          <button
            type="button"
            onClick={prevMonth}
            title="ماه قبل"
            aria-label="ماه قبل"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#1c2544]/85 transition-all hover:bg-white/45"
          >
            <ChevronRight className="h-4 w-4" />
          </button>

          <AnimatePresence mode="wait" initial={false}>
            <motion.button
              key={monthKey}
              type="button"
              onClick={jumpToTodayMonth}
              title="بازگشت سریع به امروز"
              initial={{ opacity: 0, x: monthSlideDirection * -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: monthSlideDirection * 12 }}
              transition={{ duration: 0.18 }}
              className="cursor-pointer rounded-lg px-2 py-0.5 text-xs font-extrabold tracking-tight transition-colors hover:bg-white/35"
            >
              پیشرفت {monthName} ماه
            </motion.button>
          </AnimatePresence>

          <button
            type="button"
            onClick={nextMonth}
            title="ماه بعد"
            aria-label="ماه بعد"
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-[#1c2544]/85 transition-all hover:bg-white/45"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>

        {/* Persian Weekday Mini-Labels (شنبه تا جمعه) */}
        <div className="grid grid-cols-7 gap-1 text-center">
          {JALALI_WEEKDAY_SHORT.map((letter) => (
            <span
              key={letter}
              className="text-[10px] font-bold text-[#1c2747]/65"
            >
              {letter}
            </span>
          ))}
        </div>

        {/* Accurate Aligned Jalali Mini-Calendar Heatmap Grid */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={monthKey}
            initial={{ opacity: 0, x: monthSlideDirection * -14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: monthSlideDirection * 14 }}
            transition={{ duration: 0.22 }}
            className="grid grid-cols-7 gap-1"
          >
            {/* Leading weekday spacers so day ۱ lands on its exact Persian weekday column */}
            {Array.from({ length: startWeekdayOffset }, (_, spacerIdx) => (
              <span
                key={`spacer-${spacerIdx}`}
                aria-hidden="true"
                className="aspect-square"
              />
            ))}

            {days.map((cell) => {
              const isSelected = effectiveDayNum === cell.day;
              return (
                <button
                  key={cell.day}
                  type="button"
                  onClick={() => setSelectedCalendarDay(cell.day)}
                  title={`${cell.isToday ? "امروز • " : ""}${toPersianDigits(cell.day)} ${monthName} • ${toPersianDigits(cell.tasks.length)} کار`}
                  aria-label={`${cell.isToday ? "امروز، " : ""}روز ${toPersianDigits(cell.day)} ${monthName}، ${toPersianDigits(cell.tasks.length)} کار`}
                  aria-pressed={isSelected}
                  className={cn(
                    "relative flex aspect-square cursor-pointer items-center justify-center rounded-[7px] border text-[10px] font-bold transition-all duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300",
                    HEATMAP_STYLES[cell.intensity],
                    // Persistent Today glowing ring even if user selects another date
                    cell.isToday &&
                      !isSelected &&
                      "border-cyan-500/80 ring-2 ring-cyan-400/75 shadow-[0_0_12px_rgba(56,189,248,0.55)]",
                    // Active selected cell highlight
                    isSelected &&
                      (cell.isToday
                        ? "border-white bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-500 text-white ring-2 ring-white/85 shadow-[0_0_16px_rgba(129,140,248,0.8)]"
                        : "ring-2 ring-[#1c2850]/70 shadow-[0_0_12px_rgba(125,211,252,0.85)]")
                  )}
                >
                  <span className="leading-none">
                    {toPersianDigits(cell.day)}
                  </span>

                  {/* Persistent subtle glowing dot on Today's cell */}
                  {cell.isToday && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        "absolute bottom-0.5 h-1 w-1 rounded-full",
                        isSelected
                          ? "bg-white shadow-[0_0_6px_rgba(255,255,255,0.95)]"
                          : "bg-cyan-500 shadow-[0_0_6px_rgba(6,182,212,0.9)]"
                      )}
                    />
                  )}
                </button>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Active Day Interactive Task Strip (defaults to Today's tasks) */}
        <AnimatePresence mode="wait">
          {selectedDayInfo && (
            <motion.div
              key={`${monthKey}-${selectedDayInfo.day}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="flex flex-col gap-1 rounded-xl border border-white/55 bg-white/34 p-2.5 text-[10.5px] font-semibold text-[#172142]"
            >
              <div className="flex items-center justify-between border-b border-[#172142]/10 pb-1">
                <span className="flex items-center gap-1.5 font-bold">
                  <span>
                    {toPersianDigits(selectedDayInfo.day)} {monthName}
                  </span>
                  {selectedDayInfo.isToday && (
                    <span className="rounded-full bg-indigo-600/85 px-1.5 py-0.2 text-[9px] font-extrabold text-white">
                      امروز
                    </span>
                  )}
                </span>
                <span className="rounded-full bg-[#1a2444]/12 px-2 py-0.5 text-[9.5px] font-bold">
                  {toPersianDigits(selectedDayInfo.tasks.length)} کار
                </span>
              </div>

              {selectedDayInfo.tasks.length > 0 ? (
                <div className="flex max-h-[108px] flex-col gap-1 overflow-y-auto">
                  {selectedDayInfo.tasks.map((task) => {
                    const isDone = task.status === "done";
                    const members = getTaskAssigneeIds(task)
                      .map((id) => usersById[id])
                      .filter((u): u is User => Boolean(u));
                    return (
                      <div
                        key={task.id}
                        className="flex items-center justify-between gap-1.5 rounded-md px-1 py-1 hover:bg-white/45"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleTaskDone(task.id)}
                            aria-label={`تغییر تکمیل ${task.title}`}
                            className={cn(
                              "flex h-3.5 w-3.5 shrink-0 cursor-pointer items-center justify-center rounded-full border",
                              isDone
                                ? "border-[#172142] bg-[#172142] text-cyan-200"
                                : "border-[#172142]/40 bg-white/50 text-transparent"
                            )}
                          >
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openTaskDrawer(task.id)}
                            className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-0.5 text-right"
                          >
                            <span
                              className={cn(
                                "w-full truncate",
                                isDone && "opacity-55 line-through"
                              )}
                            >
                              {task.title}
                            </span>
                            {isFocused && (
                              <div className="flex items-center gap-1">
                                <StatusBadge status={task.status} tone="light" />
                                {members.length > 0 && (
                                  <AvatarStack
                                    users={members}
                                    max={3}
                                    size="xs"
                                  />
                                )}
                              </div>
                            )}
                          </button>
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => openEditTaskModal(task.id)}
                            aria-label={`ویرایش ${task.title}`}
                            className="flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded text-[#172142]/70 hover:bg-white/60 hover:text-[#172142]"
                          >
                            <Pencil className="h-2.5 w-2.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTask(task.id)}
                            aria-label={`حذف ${task.title}`}
                            className="flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded text-[#172142]/70 hover:bg-rose-500/20 hover:text-rose-700"
                          >
                            <Trash2 className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center justify-between py-0.5 text-[10px] text-[#172142]/75">
                  <span>کاری ثبت نشده</span>
                  <button
                    type="button"
                    onClick={() =>
                      openCreateTaskModal("monthly", {
                        dueDate: selectedDueDateKey,
                      })
                    }
                    className="cursor-pointer font-bold text-indigo-700 hover:underline"
                  >
                    + افزودن
                  </button>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Circular Glowing SVG Progress Ring */}
        <div className="mt-auto flex flex-col items-center justify-center pt-1">
          <div className="relative flex h-[100px] w-[100px] items-center justify-center">
            <svg
              viewBox="0 0 96 96"
              className="h-full w-full -rotate-90 drop-shadow-[0_4px_16px_rgba(125,211,252,0.5)]"
            >
              <defs>
                <linearGradient
                  id="monthlyRingGrad"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#A5F3FC" />
                  <stop offset="50%" stopColor="#93C5FD" />
                  <stop offset="100%" stopColor="#D8B4FE" />
                </linearGradient>
              </defs>
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="rgba(30, 41, 78, 0.26)"
                stroke="rgba(255,255,255,0.38)"
                strokeWidth="7.5"
              />
              <motion.circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="url(#monthlyRingGrad)"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={false}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span
                dir="ltr"
                className="text-lg leading-none font-extrabold text-white drop-shadow-[0_1px_6px_rgba(15,23,42,0.38)]"
              >
                {formatPersianPercent(completionPercent)}
              </span>
              <span className="mt-1 text-[10px] font-medium text-white/95">
                تکمیل شده
              </span>
            </div>
          </div>

          <p className="mt-2 text-xs font-bold text-[#1a2442]/92">
            {toPersianDigits(completedCount)} از {toPersianDigits(totalCount)}{" "}
            کار انجام شده
          </p>
        </div>
      </div>
    </GlassCard>
  );
}
