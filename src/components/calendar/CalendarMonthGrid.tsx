"use client";

import { useState, type DragEvent } from "react";
import { Plus } from "lucide-react";
import { AvatarStack, GlassPanel } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  JALALI_WEEKDAY_NAMES,
  JALALI_WEEKDAY_SHORT,
  isSameJalaliDate,
  type CalendarGridCell,
  type JalaliDate,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";
import { getTaskAssigneeIds, useTasksStore, useUIStore, useWorkspaceStore } from "@/store";
import type { CategoryColorToken, Task, User } from "@/types/schema";
import { CALENDAR_PILL_BY_COLOR, resolveCategoryColor } from "./calendarStyles";

const DOT_COLOR_BY_TOKEN: Record<CategoryColorToken, string> = {
  sky: "bg-sky-300 shadow-[0_0_6px_rgba(125,211,252,0.9)]",
  violet: "bg-purple-300 shadow-[0_0_6px_rgba(196,181,253,0.9)]",
  amber: "bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.9)]",
  emerald: "bg-emerald-300 shadow-[0_0_6px_rgba(110,231,183,0.9)]",
  rose: "bg-rose-300 shadow-[0_0_6px_rgba(253,164,175,0.9)]",
  cyan: "bg-cyan-300 shadow-[0_0_6px_rgba(103,232,249,0.9)]",
};

interface CalendarMonthGridProps {
  cells: CalendarGridCell[];
  tasksByDateKey: Map<string, Task[]>;
  selectedDate: JalaliDate;
  onSelectDate: (date: JalaliDate) => void;
  onRescheduleTask: (taskId: string, targetDate: JalaliDate) => void;
}

export function CalendarMonthGrid({
  cells,
  tasksByDateKey,
  selectedDate,
  onSelectDate,
  onRescheduleTask,
}: CalendarMonthGridProps) {
  const [dragOverKey, setDragOverKey] = useState<string | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);

  const categories = useTasksStore((s) => s.categories);
  const usersById = useWorkspaceStore((s) => s.usersById);
  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  const handleDragStart = (e: DragEvent, taskId: string) => {
    e.dataTransfer.setData("text/taskline-task-id", taskId);
    e.dataTransfer.effectAllowed = "move";
    setDraggingTaskId(taskId);
  };

  const handleDragEnd = () => {
    setDraggingTaskId(null);
    setDragOverKey(null);
  };

  const handleDragOver = (e: DragEvent, cellKey: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverKey !== cellKey) {
      setDragOverKey(cellKey);
    }
  };

  const handleDrop = (e: DragEvent, cell: CalendarGridCell) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("text/taskline-task-id");
    setDragOverKey(null);
    setDraggingTaskId(null);
    if (taskId) {
      onRescheduleTask(taskId, cell.date);
      onSelectDate(cell.date);
    }
  };

  return (
    <GlassPanel variant="dark" className="flex flex-1 flex-col p-3.5 sm:p-4">
      {/* Weekday Header Row (شنبه تا جمعه — compact letters on mobile, full names on sm+) */}
      <div className="mb-2 grid grid-cols-7 gap-1 text-center sm:mb-2.5 sm:gap-2">
        {JALALI_WEEKDAY_NAMES.map((dayName, idx) => (
          <div
            key={dayName}
            className={cn(
              "rounded-xl py-1.5 text-[11px] font-bold sm:text-xs",
              idx === 6
                ? "bg-rose-400/12 text-rose-200/90"
                : "bg-white/[0.05] text-white/80"
            )}
          >
            <span className="sm:hidden">{JALALI_WEEKDAY_SHORT[idx]}</span>
            <span className="hidden sm:inline">{dayName}</span>
          </div>
        ))}
      </div>

      {/* 7-Column Frosted Day Bento Grid */}
      <div className="grid flex-1 grid-cols-7 gap-1 sm:gap-1.5 md:gap-2">
        {cells.map((cell) => {
          const dayTasks = tasksByDateKey.get(cell.key) ?? [];
          const isSelected = isSameJalaliDate(cell.date, selectedDate);
          const isDragOver = dragOverKey === cell.key;
          const visibleTasks = dayTasks.slice(0, 3);
          const overflowCount = dayTasks.length - visibleTasks.length;

          return (
            <div
              key={cell.key}
              onClick={() => onSelectDate(cell.date)}
              onDragOver={(e) => handleDragOver(e, cell.key)}
              onDragLeave={() => {
                if (dragOverKey === cell.key) setDragOverKey(null);
              }}
              onDrop={(e) => handleDrop(e, cell)}
              className={cn(
                "group relative flex min-h-[58px] cursor-pointer flex-col rounded-xl border p-1.5 transition-all duration-200 md:min-h-[118px] md:rounded-2xl md:p-2",
                cell.isCurrentMonth
                  ? "border-white/14 bg-white/[0.06] hover:border-white/30 hover:bg-white/[0.1]"
                  : "border-white/8 bg-white/[0.025] opacity-50 hover:opacity-80",
                cell.isToday &&
                  "border-cyan-200/75 bg-gradient-to-br from-cyan-300/16 via-sky-300/10 to-purple-400/18 ring-1 ring-cyan-200/60 shadow-[inset_0_0_24px_rgba(103,232,249,0.18),0_0_22px_-4px_rgba(125,211,252,0.42)]",
                isSelected &&
                  !cell.isToday &&
                  "border-white/55 bg-white/[0.15] shadow-[inset_0_1px_0_rgba(255,255,255,0.45),0_8px_22px_-8px_rgba(168,85,247,0.4)]",
                isDragOver &&
                  "scale-[1.02] border-cyan-300 bg-cyan-300/22 ring-2 ring-cyan-200/80"
              )}
            >
              {/* Cell Top Row: Persian Day Number + Today Badge + Quick "+" Button */}
              <div className="mb-1 flex items-center justify-center gap-1 md:mb-1.5 md:justify-between">
                <div className="flex items-center gap-1.5">
                  <span
                    className={cn(
                      "flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-xs font-extrabold transition-colors",
                      cell.isToday
                        ? "bg-gradient-to-br from-cyan-200 to-purple-300 text-[#121c38] shadow-[0_0_12px_rgba(103,232,249,0.8)]"
                        : cell.weekdayIndex === 6
                          ? "text-rose-200/90"
                          : "text-white/90"
                    )}
                  >
                    {toPersianDigits(cell.date.jd)}
                  </span>

                  {cell.isToday && (
                    <span className="hidden rounded-full bg-cyan-200/20 px-1.5 py-0.5 text-[9px] font-bold text-cyan-100 md:inline-block">
                      امروز
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDate(cell.date);
                    openCreateTaskModal("daily", { dueDate: cell.key });
                  }}
                  title={`افزودن کار در ${cell.key}`}
                  aria-label={`افزودن کار در ${cell.key}`}
                  className="hidden h-5.5 w-5.5 cursor-pointer items-center justify-center rounded-lg border border-white/25 bg-white/14 text-white opacity-0 transition-all hover:border-cyan-200/70 hover:bg-cyan-300/30 group-hover:opacity-100 focus-visible:opacity-100 md:flex"
                >
                  <Plus className="h-3 w-3 stroke-[2.6]" />
                </button>
              </div>

              {/* Mobile Compact Glowing Category Dots (<md) */}
              <div className="mt-auto flex flex-wrap items-center justify-center gap-1 pb-0.5 md:hidden">
                {dayTasks.slice(0, 4).map((task) => {
                  const colorToken = resolveCategoryColor(
                    task.category,
                    categories
                  );
                  return (
                    <span
                      key={task.id}
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        DOT_COLOR_BY_TOKEN[colorToken],
                        task.status === "done" && "opacity-45"
                      )}
                    />
                  );
                })}
                {dayTasks.length > 4 && (
                  <span className="text-[8px] font-bold text-cyan-200">
                    +{toPersianDigits(dayTasks.length - 4)}
                  </span>
                )}
              </div>

              {/* Desktop / Tablet Full Draggable Task Pills (md+) */}
              <div className="hidden flex-1 flex-col gap-1 md:flex">
                {visibleTasks.map((task) => {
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
                      onDragEnd={handleDragEnd}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectDate(cell.date);
                        openTaskDrawer(task.id);
                      }}
                      title={`${task.title}${task.time ? ` (${toPersianDigits(task.time)})` : ""} — برای جابه‌جایی بکشید`}
                      className={cn(
                        "flex cursor-grab items-center justify-between gap-1 rounded-lg border px-1.5 py-1 text-[10px] font-semibold backdrop-blur-md transition-all active:cursor-grabbing",
                        CALENDAR_PILL_BY_COLOR[colorToken],
                        task.priority === "high" && "border-r-2 border-r-rose-300",
                        isDone && "opacity-55 line-through",
                        draggingTaskId === task.id && "opacity-40"
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {task.title}
                      </span>

                      {assignees.length > 0 && (
                        <AvatarStack
                          users={assignees}
                          max={2}
                          size="xs"
                          className="hidden shrink-0 sm:flex"
                        />
                      )}
                    </div>
                  );
                })}

                {overflowCount > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectDate(cell.date);
                    }}
                    className="mt-0.5 w-full cursor-pointer rounded-md bg-white/10 py-0.5 text-center text-[9.5px] font-bold text-cyan-100 hover:bg-white/18"
                  >
                    +{toPersianDigits(overflowCount)} مورد دیگر
                  </button>
                )}

                {/* Clickable empty space at bottom of cell opens Create Modal with pre-filled date */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectDate(cell.date);
                    openCreateTaskModal("daily", { dueDate: cell.key });
                  }}
                  aria-label={`افزودن کار در فضای خالی ${cell.key}`}
                  className="mt-auto min-h-[14px] w-full flex-1 cursor-pointer rounded-lg transition-colors hover:bg-white/[0.05]"
                />
              </div>
            </div>
          );
        })}
      </div>
    </GlassPanel>
  );
}
