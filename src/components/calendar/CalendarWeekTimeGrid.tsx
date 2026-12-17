"use client";

import { useState, type DragEvent } from "react";
import { Clock, Plus } from "lucide-react";
import { AvatarStack, GlassPanel } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  JALALI_WEEKDAY_NAMES,
  formatHourSlot,
  isSameJalaliDate,
  parseTaskTimeToMinutes,
  type CalendarGridCell,
  type JalaliDate,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  useSettingsStore,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { Task, User } from "@/types/schema";
import {
  CALENDAR_BLOCK_BY_COLOR,
  CALENDAR_PILL_BY_COLOR,
  resolveCategoryColor,
} from "./calendarStyles";

const START_HOUR = 8;
const END_HOUR = 22;
const HOURS = Array.from(
  { length: END_HOUR - START_HOUR + 1 },
  (_, idx) => START_HOUR + idx
);
const SLOT_HEIGHT_PX = 52;

interface CalendarWeekTimeGridProps {
  weekDays: CalendarGridCell[];
  tasksByDateKey: Map<string, Task[]>;
  selectedDate: JalaliDate;
  onSelectDate: (date: JalaliDate) => void;
  onRescheduleTask: (
    taskId: string,
    targetDate: JalaliDate,
    targetTime?: string
  ) => void;
}

export function CalendarWeekTimeGrid({
  weekDays,
  tasksByDateKey,
  selectedDate,
  onSelectDate,
  onRescheduleTask,
}: CalendarWeekTimeGridProps) {
  const [dragOverSlot, setDragOverSlot] = useState<string | null>(null);

  const categories = useTasksStore((s) => s.categories);
  const usersById = useWorkspaceStore((s) => s.usersById);
  const timeFormat = useSettingsStore((s) => s.timeFormat);
  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  const handleDragStart = (e: DragEvent, taskId: string) => {
    e.dataTransfer.setData("text/taskline-task-id", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDropOnAllDay = (e: DragEvent, cell: CalendarGridCell) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/taskline-task-id");
    setDragOverSlot(null);
    if (taskId) {
      onRescheduleTask(taskId, cell.date, "");
      onSelectDate(cell.date);
    }
  };

  const handleDropOnHour = (
    e: DragEvent,
    cell: CalendarGridCell,
    hour: number
  ) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/taskline-task-id");
    setDragOverSlot(null);
    if (taskId) {
      const formattedTime = toPersianDigits(
        `${String(hour).padStart(2, "0")}:00`
      );
      onRescheduleTask(taskId, cell.date, formattedTime);
      onSelectDate(cell.date);
    }
  };

  return (
    <GlassPanel
      variant="dark"
      className="flex flex-1 flex-col overflow-hidden p-3.5 sm:p-4"
    >
      <div className="overflow-x-auto">
        <div className="min-w-[680px]">
          {/* Top Sticky Weekday Header Row */}
          <div className="mb-2 grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-1.5">
            <div className="flex items-center justify-center rounded-xl bg-white/[0.04] text-[10.5px] font-bold text-white/55">
              ساعت
            </div>
            {weekDays.map((day) => {
              const isSelected = isSameJalaliDate(day.date, selectedDate);
              return (
                <button
                  key={day.key}
                  type="button"
                  onClick={() => onSelectDate(day.date)}
                  className={cn(
                    "flex cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl border py-2 transition-all",
                    day.isToday
                      ? "border-cyan-200/75 bg-gradient-to-br from-cyan-300/20 to-purple-400/22 text-white shadow-[0_0_18px_-4px_rgba(103,232,249,0.45)]"
                      : isSelected
                        ? "border-white/50 bg-white/16 text-white"
                        : "border-white/12 bg-white/[0.05] text-white/80 hover:bg-white/10"
                  )}
                >
                  <span className="text-[11px] font-bold">
                    {JALALI_WEEKDAY_NAMES[day.weekdayIndex]}
                  </span>
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold",
                      day.isToday
                        ? "bg-gradient-to-br from-cyan-200 to-purple-300 text-[#121c38]"
                        : "text-white/90"
                    )}
                  >
                    {toPersianDigits(day.date.jd)}
                  </span>
                </button>
              );
            })}
          </div>

          {/* All-Day ("تمام روز") Row */}
          <div className="mb-2.5 grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-1.5 border-b border-white/14 pb-2.5">
            <div className="flex items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] px-1 text-center text-[10px] font-bold text-cyan-200/85">
              تمام روز
            </div>

            {weekDays.map((day) => {
              const dayTasks = tasksByDateKey.get(day.key) ?? [];
              const allDayTasks = dayTasks.filter(
                (t) => parseTaskTimeToMinutes(t.time) === null
              );
              const slotId = `allday-${day.key}`;
              const isOver = dragOverSlot === slotId;

              return (
                <div
                  key={slotId}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragOverSlot(slotId);
                  }}
                  onDragLeave={() => {
                    if (dragOverSlot === slotId) setDragOverSlot(null);
                  }}
                  onDrop={(e) => handleDropOnAllDay(e, day)}
                  className={cn(
                    "flex min-h-[44px] flex-col gap-1 rounded-xl border border-white/10 bg-white/[0.04] p-1.5 transition-colors",
                    isOver && "border-cyan-300 bg-cyan-300/20"
                  )}
                >
                  {allDayTasks.map((task) => {
                    const colorToken = resolveCategoryColor(
                      task.category,
                      categories
                    );
                    const isDone = task.status === "done";
                    return (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        onClick={() => {
                          onSelectDate(day.date);
                          openTaskDrawer(task.id);
                        }}
                        className={cn(
                          "cursor-pointer truncate rounded-lg border px-1.5 py-0.5 text-[10px] font-semibold backdrop-blur-md",
                          CALENDAR_PILL_BY_COLOR[colorToken],
                          isDone && "opacity-55 line-through"
                        )}
                      >
                        {task.title}
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      onSelectDate(day.date);
                      openCreateTaskModal("daily", { dueDate: day.key });
                    }}
                    title={`افزودن کار تمام روز (${day.key})`}
                    className="mt-auto flex h-4.5 w-full cursor-pointer items-center justify-center rounded text-white/35 opacity-0 transition-opacity hover:bg-white/10 hover:text-white group-hover:opacity-100 hover:opacity-100"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Scrollable Hourly Grid (۰۸:۰۰ تا ۲۲:۰۰) */}
          <div className="max-h-[520px] overflow-y-auto pl-1">
            <div className="grid grid-cols-[64px_repeat(7,minmax(0,1fr))] gap-1.5">
              {/* Hour Labels Column */}
              <div className="flex flex-col">
                {HOURS.map((hour) => (
                  <div
                    key={hour}
                    style={{ height: SLOT_HEIGHT_PX }}
                    className="flex items-start justify-center pt-1 text-[10.5px] font-semibold text-white/60"
                  >
                    {formatHourSlot(hour, timeFormat)}
                  </div>
                ))}
              </div>

              {/* 7 Day Time Columns */}
              {weekDays.map((day) => {
                const dayTasks = tasksByDateKey.get(day.key) ?? [];
                const timedTasks = dayTasks
                  .map((task) => ({
                    task,
                    minutes: parseTaskTimeToMinutes(task.time),
                  }))
                  .filter(
                    (entry): entry is { task: Task; minutes: number } =>
                      entry.minutes !== null
                  );

                return (
                  <div
                    key={day.key}
                    style={{ height: HOURS.length * SLOT_HEIGHT_PX }}
                    className={cn(
                      "relative rounded-2xl border border-white/10 bg-white/[0.03]",
                      day.isToday && "border-cyan-200/35 bg-cyan-300/[0.05]"
                    )}
                  >
                    {/* Hourly Interactive Drop/Click Slots */}
                    {HOURS.map((hour) => {
                      const slotId = `${day.key}-${hour}`;
                      const isOver = dragOverSlot === slotId;
                      return (
                        <button
                          key={slotId}
                          type="button"
                          style={{ height: SLOT_HEIGHT_PX }}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragOverSlot(slotId);
                          }}
                          onDragLeave={() => {
                            if (dragOverSlot === slotId) setDragOverSlot(null);
                          }}
                          onDrop={(e) => handleDropOnHour(e, day, hour)}
                          onClick={() => {
                            onSelectDate(day.date);
                            openCreateTaskModal("daily", {
                              dueDate: day.key,
                              time: toPersianDigits(
                                `${String(hour).padStart(2, "0")}:00`
                              ),
                            });
                          }}
                          aria-label={`افزودن کار در ${day.key} ساعت ${toPersianDigits(hour)}`}
                          className={cn(
                            "block w-full cursor-pointer border-b border-white/[0.07] transition-colors last:border-b-0 hover:bg-white/[0.07]",
                            isOver && "bg-cyan-300/22"
                          )}
                        />
                      );
                    })}

                    {/* Floating Frosted Glass Time-Blocked Task Cards */}
                    {timedTasks.map(({ task, minutes }) => {
                      const clampedMinutes = Math.max(
                        START_HOUR * 60,
                        Math.min(END_HOUR * 60 + 30, minutes)
                      );
                      const topPx =
                        ((clampedMinutes - START_HOUR * 60) / 60) *
                        SLOT_HEIGHT_PX;
                      const colorToken = resolveCategoryColor(
                        task.category,
                        categories
                      );
                      const assignees = getTaskAssigneeIds(task)
                        .map((id) => usersById[id])
                        .filter((u): u is User => Boolean(u));
                      const isDone = task.status === "done";

                      return (
                        <div
                          key={task.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, task.id)}
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectDate(day.date);
                            openTaskDrawer(task.id);
                          }}
                          style={{
                            top: topPx + 2,
                            minHeight: SLOT_HEIGHT_PX - 6,
                          }}
                          className={cn(
                            "absolute inset-x-1 z-10 flex cursor-grab flex-col justify-between rounded-xl border p-1.5 backdrop-blur-xl transition-transform hover:z-20 hover:scale-[1.02] active:cursor-grabbing",
                            CALENDAR_BLOCK_BY_COLOR[colorToken],
                            isDone && "opacity-60 line-through"
                          )}
                        >
                          <p className="line-clamp-1 text-[10.5px] font-bold">
                            {task.title}
                          </p>
                          <div className="mt-1 flex items-center justify-between gap-1">
                            <span className="inline-flex items-center gap-0.5 text-[9.5px] text-white/85">
                              <Clock className="h-2.5 w-2.5" />
                              {toPersianDigits(task.time ?? "")}
                            </span>
                            {assignees.length > 0 && (
                              <AvatarStack
                                users={assignees}
                                max={2}
                                size="xs"
                              />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </GlassPanel>
  );
}
