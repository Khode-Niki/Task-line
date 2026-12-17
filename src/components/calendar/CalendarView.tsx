"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  Users,
} from "lucide-react";
import {
  GlassPanel,
  GlassSegmentedControl,
  MemberAvatar,
  type SegmentedOption,
} from "@/components/ui";
import { useLiveTodayJalali } from "@/hooks/useLiveTodayJalali";
import { cn } from "@/lib/cn";
import {
  JALALI_MONTH_NAMES,
  addJalaliDays,
  buildJalaliMonthGrid,
  buildJalaliWeek,
  formatJalaliKey,
  getPersianWeekdayIndex,
  parseJalaliKey,
  shiftJalaliMonth,
  type JalaliDate,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  selectFilteredTasks,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { Task, TaskCategory } from "@/types/schema";
import { CalendarDayAgenda } from "./CalendarDayAgenda";
import { CalendarMonthGrid } from "./CalendarMonthGrid";
import { CalendarWeekTimeGrid } from "./CalendarWeekTimeGrid";

type CalendarMode = "month" | "week";
type AssigneeFilter = "all" | "mine" | string;

const VIEW_MODE_OPTIONS: readonly SegmentedOption<CalendarMode>[] = [
  { value: "month", label: "نمای ماهانه" },
  { value: "week", label: "نمای هفتگی" },
] as const;

export function CalendarView() {
  const today = useLiveTodayJalali();
  const [viewMode, setViewMode] = useState<CalendarMode>("month");
  const [viewYear, setViewYear] = useState(today.jy);
  const [viewMonth, setViewMonth] = useState(today.jm);
  const [selectedDate, setSelectedDate] = useState<JalaliDate>(today);
  const [categoryFilter, setCategoryFilter] = useState<TaskCategory | null>(
    null
  );
  const [assigneeFilter, setAssigneeFilter] = useState<AssigneeFilter>("all");

  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const currentUserId = useWorkspaceStore((s) => s.currentUserId);

  const tasks = useTasksStore((s) => s.tasks);
  const categories = useTasksStore((s) => s.categories);
  const updateTask = useTasksStore((s) => s.updateTask);

  const searchQuery = useUIStore((s) => s.searchQuery);
  const showToast = useUIStore((s) => s.showToast);

  // Filter workspace tasks by Search, Category, and Assignee
  const filteredTasks = useMemo(() => {
    const base = selectFilteredTasks(tasks, {
      workspaceId: activeWorkspace.id,
      category: categoryFilter,
      searchQuery,
    });

    if (assigneeFilter === "all") return base;
    const targetId =
      assigneeFilter === "mine" ? currentUserId : assigneeFilter;

    return base.filter((task) => getTaskAssigneeIds(task).includes(targetId));
  }, [
    tasks,
    activeWorkspace.id,
    categoryFilter,
    searchQuery,
    assigneeFilter,
    currentUserId,
  ]);

  // Index filtered tasks by canonical Jalali date key ("۱۴۰۵/۰۹/۲۶")
  const tasksByDateKey = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of filteredTasks) {
      const parsed = parseJalaliKey(task.dueDate);
      if (!parsed) continue;
      const key = formatJalaliKey(parsed);
      const list = map.get(key) ?? [];
      list.push(task);
      map.set(key, list);
    }
    return map;
  }, [filteredTasks]);

  const monthCells = useMemo(
    () => buildJalaliMonthGrid(viewYear, viewMonth, today),
    [viewYear, viewMonth, today]
  );

  const weekDays = useMemo(
    () => buildJalaliWeek(selectedDate, today),
    [selectedDate, today]
  );

  const selectedDateKey = formatJalaliKey(selectedDate);
  const selectedDayTasks = tasksByDateKey.get(selectedDateKey) ?? [];

  const handleNavigate = (delta: -1 | 1) => {
    if (viewMode === "month") {
      const next = shiftJalaliMonth(viewYear, viewMonth, delta);
      setViewYear(next.jy);
      setViewMonth(next.jm);
    } else {
      const nextDate = addJalaliDays(selectedDate, delta * 7);
      setSelectedDate(nextDate);
      setViewYear(nextDate.jy);
      setViewMonth(nextDate.jm);
    }
  };

  const handleJumpToday = () => {
    setViewYear(today.jy);
    setViewMonth(today.jm);
    setSelectedDate(today);
  };

  const handleSelectDate = (date: JalaliDate) => {
    setSelectedDate(date);
    if (date.jy !== viewYear || date.jm !== viewMonth) {
      setViewYear(date.jy);
      setViewMonth(date.jm);
    }
  };

  const handleRescheduleTask = (
    taskId: string,
    targetDate: JalaliDate,
    targetTime?: string
  ) => {
    const newDueKey = formatJalaliKey(targetDate);
    updateTask(taskId, {
      dueDate: newDueKey,
      monthDay: targetDate.jd,
      weekDayIndex: getPersianWeekdayIndex(targetDate),
      ...(targetTime !== undefined ? { time: targetTime } : {}),
    });
    showToast(`تاریخ کار به ${newDueKey} منتقل شد`);
  };

  const headerTitle =
    viewMode === "month"
      ? `${JALALI_MONTH_NAMES[viewMonth - 1]} ${toPersianDigits(viewYear)}`
      : `${toPersianDigits(weekDays[0].date.jd)} ${JALALI_MONTH_NAMES[weekDays[0].date.jm - 1]} تا ${toPersianDigits(weekDays[6].date.jd)} ${JALALI_MONTH_NAMES[weekDays[6].date.jm - 1]} ${toPersianDigits(weekDays[6].date.jy)}`;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      aria-label="تقویم شمسی تسک‌لاین"
      className="flex flex-1 flex-col gap-4"
    >
      {/* Top Glass Calendar Header & Controls */}
      <GlassPanel variant="dark" className="flex flex-col gap-3.5 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Right (RTL Start): Month/Year Title + Prev/Next + Today Quick-Jump */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300/80 to-purple-400/85 text-[#131c38] shadow-[0_4px_14px_rgba(103,232,249,0.35)]">
                <CalendarIcon className="h-4.5 w-4.5 stroke-[2.3]" />
              </span>
              <h2 className="text-lg font-extrabold text-white sm:text-xl">
                {headerTitle}
              </h2>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => handleNavigate(-1)}
                title={viewMode === "month" ? "ماه قبل" : "هفته قبل"}
                aria-label={viewMode === "month" ? "ماه قبل" : "هفته قبل"}
                className="flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-xl border border-white/18 bg-white/10 text-white/85 transition-all hover:border-white/38 hover:bg-white/18 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={handleJumpToday}
                className="h-8.5 cursor-pointer rounded-xl border border-cyan-200/45 bg-cyan-300/18 px-3.5 text-xs font-bold text-cyan-50 shadow-[0_0_16px_-4px_rgba(103,232,249,0.45)] transition-all hover:bg-cyan-300/28"
              >
                امروز
              </button>

              <button
                type="button"
                onClick={() => handleNavigate(1)}
                title={viewMode === "month" ? "ماه بعد" : "هفته بعد"}
                aria-label={viewMode === "month" ? "ماه بعد" : "هفته بعد"}
                className="flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-xl border border-white/18 bg-white/10 text-white/85 transition-all hover:border-white/38 hover:bg-white/18 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Left (RTL End): View Mode Switcher ("نمای ماهانه" | "نمای هفتگی") */}
          <div className="w-full sm:w-[270px]">
            <GlassSegmentedControl
              options={VIEW_MODE_OPTIONS}
              value={viewMode}
              onChange={setViewMode}
              layoutId="calendar-view-mode-pill"
              ariaLabel="تغییر نمای تقویم"
            />
          </div>
        </div>

        {/* Category & Team Assignee Filter Pills */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-white/12 pt-3">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ml-1 inline-flex items-center gap-1 text-[11px] font-semibold text-white/60">
              <Filter className="h-3 w-3" />
              <span>دسته‌بندی:</span>
            </span>

            <button
              type="button"
              onClick={() => setCategoryFilter(null)}
              className={cn(
                "h-7.5 cursor-pointer rounded-full border px-3 text-[11px] font-bold transition-all",
                categoryFilter === null
                  ? "border-cyan-200/75 bg-cyan-300/24 text-white"
                  : "border-white/14 bg-white/[0.06] text-white/70 hover:bg-white/14 hover:text-white"
              )}
            >
              همه
            </button>

            {categories.map((cat) => {
              const active = categoryFilter === cat.name;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    setCategoryFilter(active ? null : cat.name)
                  }
                  className={cn(
                    "h-7.5 cursor-pointer rounded-full border px-3 text-[11px] font-bold transition-all",
                    active
                      ? "border-cyan-200/75 bg-cyan-300/24 text-white shadow-[0_0_12px_rgba(103,232,249,0.3)]"
                      : "border-white/14 bg-white/[0.06] text-white/70 hover:bg-white/14 hover:text-white"
                  )}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Assignee Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ml-1 inline-flex items-center gap-1 text-[11px] font-semibold text-white/60">
              <Users className="h-3 w-3" />
              <span>مسئول:</span>
            </span>

            <button
              type="button"
              onClick={() => setAssigneeFilter("all")}
              className={cn(
                "h-7.5 cursor-pointer rounded-full border px-2.5 text-[11px] font-bold transition-all",
                assigneeFilter === "all"
                  ? "border-purple-200/75 bg-purple-300/24 text-white"
                  : "border-white/14 bg-white/[0.06] text-white/70 hover:bg-white/14 hover:text-white"
              )}
            >
              همه اعضا
            </button>

            <button
              type="button"
              onClick={() => setAssigneeFilter("mine")}
              className={cn(
                "h-7.5 cursor-pointer rounded-full border px-2.5 text-[11px] font-bold transition-all",
                assigneeFilter === "mine"
                  ? "border-purple-200/75 bg-purple-300/24 text-white"
                  : "border-white/14 bg-white/[0.06] text-white/70 hover:bg-white/14 hover:text-white"
              )}
            >
              کارهای من
            </button>

            {activeWorkspace.members.length > 1 &&
              activeWorkspace.members.map((member) => {
                const active = assigneeFilter === member.id;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() =>
                      setAssigneeFilter(active ? "all" : member.id)
                    }
                    className={cn(
                      "inline-flex h-7.5 cursor-pointer items-center gap-1.5 rounded-full border py-0.5 pr-1 pl-2.5 text-[11px] font-bold transition-all",
                      active
                        ? "border-cyan-200/75 bg-cyan-300/24 text-white"
                        : "border-white/14 bg-white/[0.06] text-white/75 hover:bg-white/14 hover:text-white"
                    )}
                  >
                    <MemberAvatar user={member} size="xs" />
                    <span>{member.name.split(" ")[0]}</span>
                  </button>
                );
              })}
          </div>
        </div>
      </GlassPanel>

      {/* Main Split Area: Calendar Grid (Right) + Selected Day Agenda Side-Panel (Left) */}
      <div className="flex flex-1 flex-col gap-4 xl:flex-row">
        <div className="flex min-w-0 flex-1 flex-col">
          <AnimatePresence mode="wait" initial={false}>
            {viewMode === "month" ? (
              <motion.div
                key={`month-${viewYear}-${viewMonth}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex flex-1 flex-col"
              >
                <CalendarMonthGrid
                  cells={monthCells}
                  tasksByDateKey={tasksByDateKey}
                  selectedDate={selectedDate}
                  onSelectDate={handleSelectDate}
                  onRescheduleTask={handleRescheduleTask}
                />
              </motion.div>
            ) : (
              <motion.div
                key={`week-${selectedDateKey}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="flex flex-1 flex-col"
              >
                <CalendarWeekTimeGrid
                  weekDays={weekDays}
                  tasksByDateKey={tasksByDateKey}
                  selectedDate={selectedDate}
                  onSelectDate={handleSelectDate}
                  onRescheduleTask={handleRescheduleTask}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Selected Day Side-Panel (Visual Left in RTL) */}
        <div className="w-full shrink-0 xl:w-[345px]">
          <CalendarDayAgenda
            selectedDate={selectedDate}
            dayTasks={selectedDayTasks}
            defaultCategory={categoryFilter}
            defaultAssigneeId={
              assigneeFilter === "all"
                ? null
                : assigneeFilter === "mine"
                  ? currentUserId
                  : assigneeFilter
            }
          />
        </div>
      </div>
    </motion.section>
  );
}
