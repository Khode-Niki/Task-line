"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarClock,
  CalendarDays,
  Check,
  Clock,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import {
  AvatarStack,
  GlassButton,
  GlassCard,
  GlassDatePickerModal,
  StatusBadge,
} from "@/components/ui";
import { useLiveTodayJalali } from "@/hooks/useLiveTodayJalali";
import { cn } from "@/lib/cn";
import {
  addJalaliDays,
  formatJalaliFullLabel,
  formatJalaliKey,
  getPersianWeekdayIndex,
  isSameJalaliDate,
  type JalaliDate,
} from "@/lib/jalali";
import { formatPersianPercent, toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { Task, TaskCategory, User } from "@/types/schema";

interface CalendarDayAgendaProps {
  selectedDate: JalaliDate;
  dayTasks: Task[];
  defaultCategory?: TaskCategory | null;
  defaultAssigneeId?: string | null;
}

export function CalendarDayAgenda({
  selectedDate,
  dayTasks,
  defaultCategory,
  defaultAssigneeId,
}: CalendarDayAgendaProps) {
  const today = useLiveTodayJalali();
  const [quickTitle, setQuickTitle] = useState("");
  const [rescheduleTaskId, setRescheduleTaskId] = useState<string | null>(null);
  const [calendarPickerTask, setCalendarPickerTask] = useState<Task | null>(
    null
  );

  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const currentUserId = useWorkspaceStore((s) => s.currentUserId);
  const usersById = useWorkspaceStore((s) => s.usersById);

  const categories = useTasksStore((s) => s.categories);
  const createTask = useTasksStore((s) => s.createTask);
  const updateTask = useTasksStore((s) => s.updateTask);
  const toggleTaskDone = useTasksStore((s) => s.toggleTaskDone);
  const deleteTask = useTasksStore((s) => s.deleteTask);

  const handleQuickReschedule = (taskId: string, targetDate: JalaliDate) => {
    const targetKey = formatJalaliKey(targetDate);
    updateTask(taskId, {
      dueDate: targetKey,
      monthDay: targetDate.jd,
      weekDayIndex: getPersianWeekdayIndex(targetDate),
    });
    setRescheduleTaskId(null);
    showToast(`تاریخ کار به ${targetKey} تغییر یافت`);
  };

  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const openEditTaskModal = useUIStore((s) => s.openEditTaskModal);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);
  const showToast = useUIStore((s) => s.showToast);

  const selectedKey = formatJalaliKey(selectedDate);
  const isToday = isSameJalaliDate(selectedDate, today);

  const totalCount = dayTasks.length;
  const doneCount = dayTasks.filter((t) => t.status === "done").length;
  const percent =
    totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - percent / 100);

  const handleQuickAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;

    const targetAssignee = defaultAssigneeId ?? currentUserId;

    createTask(
      {
        title: quickTitle.trim(),
        horizon: "daily",
        status: "todo",
        priority: "medium",
        category: defaultCategory ?? categories[0]?.name ?? "کاری",
        dueDate: selectedKey,
        assigneeIds: [targetAssignee],
        assigneeId: targetAssignee,
        monthDay: selectedDate.jd,
        weekDayIndex: getPersianWeekdayIndex(selectedDate),
      },
      activeWorkspace.id,
      currentUserId
    );

    setQuickTitle("");
    showToast(`کار جدید در ${selectedKey} ثبت شد`);
  };

  return (
    <GlassCard
      variant="dark"
      edgeGlint="cyan-right"
      className="flex h-full min-h-[540px] flex-col justify-between p-5"
    >
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Selected Persian Date Header + Progress Ring */}
        <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/14 pb-4">
          <div className="min-w-0">
            <div className="mb-1 flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 text-cyan-200" />
              <span className="text-[11px] font-semibold text-cyan-200/90">
                برنامه روز انتخاب‌شده
              </span>
              {isToday && (
                <span className="rounded-full bg-cyan-300/20 px-2 py-0.5 text-[9.5px] font-bold text-cyan-100">
                  امروز
                </span>
              )}
            </div>

            <h3 className="text-sm leading-snug font-extrabold text-white sm:text-[15px]">
              {formatJalaliFullLabel(selectedDate)}
            </h3>

            <p className="mt-1 text-[11px] text-white/60">
              {totalCount > 0
                ? `${toPersianDigits(doneCount)} از ${toPersianDigits(totalCount)} کار تکمیل شده`
                : "برنامه‌ای برای این روز ثبت نشده"}
            </p>
          </div>

          {/* Daily Completion Progress Ring */}
          <div className="relative flex h-[64px] w-[64px] shrink-0 items-center justify-center">
            <svg
              viewBox="0 0 64 64"
              className="h-full w-full -rotate-90 drop-shadow-[0_4px_14px_rgba(103,232,249,0.4)]"
            >
              <defs>
                <linearGradient
                  id="agendaRingGrad"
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
                cx="32"
                cy="32"
                r={radius}
                fill="rgba(255,255,255,0.06)"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="5.5"
              />
              <motion.circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke="url(#agendaRingGrad)"
                strokeWidth="5.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                initial={false}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ type: "spring", stiffness: 140, damping: 22 }}
              />
            </svg>
            <span
              dir="ltr"
              className="absolute text-xs font-extrabold text-white"
            >
              {formatPersianPercent(percent)}
            </span>
          </div>
        </div>

        {/* Quick Inline Add Task Input (16px on mobile to avoid iOS zoom) */}
        <form onSubmit={handleQuickAdd} className="mb-4 flex items-center gap-2">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="افزودن سریع کار در این روز..."
            aria-label="افزودن سریع کار در این روز"
            className="h-11 min-w-0 flex-1 rounded-xl border border-white/18 bg-white/10 px-3 text-base text-white placeholder:text-white/45 backdrop-blur-md transition-all focus:border-cyan-300/60 focus:bg-white/14 focus:outline-none md:h-10 md:text-xs"
          />
          <GlassButton
            type="submit"
            variant="glow"
            size="icon"
            disabled={!quickTitle.trim()}
            title="ثبت سریع کار"
            aria-label="ثبت سریع کار"
            className="h-11 w-11 shrink-0 rounded-xl md:h-10 md:w-10"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
          </GlassButton>
        </form>

        {/* Day Checklist */}
        <ul className="flex flex-1 flex-col gap-2 overflow-y-auto pl-0.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {dayTasks.length > 0 ? (
              dayTasks.map((task) => {
                const isDone = task.status === "done";
                const assignees = getTaskAssigneeIds(task)
                  .map((id) => usersById[id])
                  .filter((u): u is User => Boolean(u));

                const isRescheduling = rescheduleTaskId === task.id;
                const tomorrowDate = addJalaliDays(today, 1);
                const nextDayFromSelected = addJalaliDays(selectedDate, 1);
                const nextWeekDate = addJalaliDays(selectedDate, 7);

                return (
                  <motion.li
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className={cn(
                      "group flex flex-col gap-2 rounded-2xl border border-white/12 bg-white/[0.06] p-3 transition-all hover:border-white/25 hover:bg-white/[0.1]",
                      isDone && "opacity-65"
                    )}
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleTaskDone(task.id)}
                        aria-label={
                          isDone
                            ? `بازگردانی ${task.title}`
                            : `تکمیل ${task.title}`
                        }
                        className="-m-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center"
                      >
                        <span
                          className={cn(
                            "flex h-5 w-5 items-center justify-center rounded-full border transition-all",
                            isDone
                              ? "border-white/80 bg-gradient-to-br from-cyan-200 to-purple-300 text-[#121c38] shadow-[0_0_12px_rgba(103,232,249,0.6)]"
                              : "border-white/30 bg-white/12 text-transparent hover:border-cyan-200/70"
                          )}
                        >
                          <Check className="h-3 w-3 stroke-[3]" />
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => openTaskDrawer(task.id)}
                        className="min-w-0 flex-1 cursor-pointer text-right focus-visible:outline-none"
                      >
                        <p
                          className={cn(
                            "text-xs leading-snug font-bold text-white",
                            isDone && "text-white/60 line-through"
                          )}
                        >
                          {task.title}
                        </p>

                        {task.time && (
                          <p className="mt-1 inline-flex items-center gap-1 text-[10.5px] text-cyan-200/85">
                            <Clock className="h-3 w-3" />
                            <span>{toPersianDigits(task.time)}</span>
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-1.5">
                          <div className="flex items-center gap-1.5">
                            <StatusBadge status={task.status} />
                            <span className="rounded-full border border-white/14 bg-white/8 px-2 py-0.5 text-[9.5px] font-semibold text-white/75">
                              {task.category}
                            </span>
                          </div>
                          {assignees.length > 0 && (
                            <AvatarStack users={assignees} max={3} size="xs" />
                          )}
                        </div>
                      </button>

                      <div className="flex shrink-0 flex-col gap-1 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100">
                        <button
                          type="button"
                          onClick={() =>
                            setRescheduleTaskId(
                              isRescheduling ? null : task.id
                            )
                          }
                          title="تغییر تاریخ"
                          aria-label={`تغییر تاریخ ${task.title}`}
                          className={cn(
                            "flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border text-white/80 transition-colors lg:h-6 lg:w-6 lg:rounded-lg",
                            isRescheduling
                              ? "border-cyan-200/75 bg-cyan-300/25 text-cyan-100"
                              : "border-white/14 bg-white/10 hover:bg-white/20 hover:text-white"
                          )}
                        >
                          <CalendarClock className="h-3.5 w-3.5 lg:h-3 lg:w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditTaskModal(task.id)}
                          aria-label={`ویرایش ${task.title}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/14 bg-white/10 text-white/80 hover:bg-white/20 hover:text-white lg:h-6 lg:w-6 lg:rounded-lg"
                        >
                          <Pencil className="h-3.5 w-3.5 lg:h-3 lg:w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          aria-label={`حذف ${task.title}`}
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/14 bg-white/10 text-white/80 hover:border-rose-300/60 hover:bg-rose-500/25 hover:text-rose-100 lg:h-6 lg:w-6 lg:rounded-lg"
                        >
                          <Trash2 className="h-3.5 w-3.5 lg:h-3 lg:w-3" />
                        </button>
                      </div>
                    </div>

                    {/* Touch-Friendly Quick Reschedule Picker ("تغییر تاریخ") */}
                    <AnimatePresence>
                      {isRescheduling && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="flex flex-wrap items-center gap-1.5 border-t border-white/12 pt-2.5">
                            <span className="text-[10px] font-bold text-cyan-200/90">
                              تغییر تاریخ به:
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickReschedule(task.id, today)
                              }
                              className="min-h-[34px] cursor-pointer rounded-xl border border-white/20 bg-white/10 px-2.5 text-[11px] font-bold text-white hover:bg-cyan-300/25"
                            >
                              امروز
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickReschedule(task.id, tomorrowDate)
                              }
                              className="min-h-[34px] cursor-pointer rounded-xl border border-white/20 bg-white/10 px-2.5 text-[11px] font-bold text-white hover:bg-cyan-300/25"
                            >
                              فردا
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickReschedule(
                                  task.id,
                                  nextDayFromSelected
                                )
                              }
                              className="min-h-[34px] cursor-pointer rounded-xl border border-white/20 bg-white/10 px-2.5 text-[11px] font-bold text-white hover:bg-cyan-300/25"
                            >
                              روز بعد
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleQuickReschedule(task.id, nextWeekDate)
                              }
                              className="min-h-[34px] cursor-pointer rounded-xl border border-white/20 bg-white/10 px-2.5 text-[11px] font-bold text-white hover:bg-purple-300/25"
                            >
                              هفته بعد
                            </button>
                            <button
                              type="button"
                              onClick={() => setCalendarPickerTask(task)}
                              className="inline-flex min-h-[34px] cursor-pointer items-center gap-1 rounded-xl border border-cyan-200/45 bg-cyan-300/18 px-2.5 text-[11px] font-bold text-cyan-100 hover:bg-cyan-300/28 hover:text-white"
                            >
                              <CalendarDays className="h-3 w-3" />
                              <span>انتخاب تاریخ...</span>
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.li>
                );
              })
            ) : (
              <motion.li
                key="empty-agenda"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-white/16 bg-white/[0.03] px-4 py-10 text-center"
              >
                <p className="text-xs font-medium text-white/65">
                  کاری برای این روز برنامه‌ریزی نشده است.
                </p>
                <button
                  type="button"
                  onClick={() =>
                    openCreateTaskModal("daily", { dueDate: selectedKey })
                  }
                  className="mt-3 inline-flex cursor-pointer items-center gap-1 rounded-xl border border-cyan-200/40 bg-cyan-300/16 px-3 py-1.5 text-[11px] font-bold text-cyan-100 hover:bg-cyan-300/28"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>افزودن کار با جزئیات کامل</span>
                </button>
              </motion.li>
            )}
          </AnimatePresence>
        </ul>
      </div>

      {/* Footer Full Modal Trigger */}
      <div className="mt-4 border-t border-white/14 pt-3.5">
        <GlassButton
          variant="glass"
          size="md"
          onClick={() => openCreateTaskModal("daily", { dueDate: selectedKey })}
          className="h-10 w-full rounded-xl text-xs font-bold"
        >
          <Plus className="h-3.5 w-3.5 text-cyan-200" />
          <span>افزودن کار جدید در {selectedKey}</span>
        </GlassButton>
      </div>

      {/* Glass Jalali Date Picker Modal for Custom Rescheduling */}
      <GlassDatePickerModal
        isOpen={Boolean(calendarPickerTask)}
        value={calendarPickerTask?.dueDate ?? selectedKey}
        title="تغییر تاریخ کار"
        onChange={(_, targetDate) => {
          if (calendarPickerTask) {
            handleQuickReschedule(calendarPickerTask.id, targetDate);
          }
          setCalendarPickerTask(null);
        }}
        onClose={() => setCalendarPickerTask(null)}
      />
    </GlassCard>
  );
}
