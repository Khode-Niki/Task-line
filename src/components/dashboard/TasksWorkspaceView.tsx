"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, MessageSquare, Pencil, Plus, Trash2 } from "lucide-react";
import { AvatarStack, GlassButton, GlassCard, StatusBadge } from "@/components/ui";
import { PRIORITY_LABELS } from "@/data/seed";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  selectFilteredTasks,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { TaskStatus, User } from "@/types/schema";

const HORIZON_TITLES = {
  daily: "کارهای روزانه",
  weekly: "کارهای هفتگی",
  monthly: "کارهای ماهانه",
} as const;

const STATUS_CYCLE: TaskStatus[] = ["todo", "in_progress", "review", "done"];

export function TasksWorkspaceView() {
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId);
  const usersById = useWorkspaceStore((s) => s.usersById);
  const tasks = useTasksStore((s) => s.tasks);
  const selectedCategory = useTasksStore((s) => s.selectedCategory);
  const toggleTaskDone = useTasksStore((s) => s.toggleTaskDone);
  const setTaskStatus = useTasksStore((s) => s.setTaskStatus);
  const deleteTask = useTasksStore((s) => s.deleteTask);

  const activeTimeframe = useUIStore((s) => s.activeTimeframe);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const openEditTaskModal = useUIStore((s) => s.openEditTaskModal);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  const filteredTasks = selectFilteredTasks(tasks, {
    workspaceId: activeWorkspaceId,
    horizon: activeTimeframe,
    category: selectedCategory,
    searchQuery,
  });

  const cycleStatus = (taskId: string, current: TaskStatus) => {
    const idx = STATUS_CYCLE.indexOf(current);
    const next = STATUS_CYCLE[(idx + 1) % STATUS_CYCLE.length];
    setTaskStatus(taskId, next);
  };

  return (
    <GlassCard
      variant="dark"
      edgeGlint="cyan-right"
      className="flex-1 justify-between p-5 sm:p-6"
    >
      <div>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/15 pb-4">
          <div>
            <h2 className="text-lg font-bold text-white">
              {HORIZON_TITLES[activeTimeframe]}
            </h2>
            <p className="mt-0.5 text-xs text-white/65">
              {toPersianDigits(filteredTasks.length)} مورد نمایش داده شده
            </p>
          </div>

          <GlassButton
            variant="primary"
            size="sm"
            onClick={() => openCreateTaskModal(activeTimeframe)}
            className="h-9 rounded-xl px-4 text-xs font-extrabold"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>افزودن کار جدید</span>
          </GlassButton>
        </div>

        <ul className="flex flex-col gap-2.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {filteredTasks.length > 0 ? (
              filteredTasks.map((task) => {
                const isDone = task.status === "done";
                const members = getTaskAssigneeIds(task)
                  .map((id) => usersById[id])
                  .filter((u): u is User => Boolean(u));
                return (
                  <motion.li
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/14 bg-white/[0.06] px-4 py-3 transition-colors hover:bg-white/[0.1]"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <button
                        type="button"
                        onClick={() => toggleTaskDone(task.id)}
                        className={cn(
                          "mt-0.5 flex h-5.5 w-5.5 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all",
                          isDone
                            ? "border-white/80 bg-gradient-to-br from-cyan-200 to-purple-300 text-slate-900 shadow-[0_0_12px_rgba(103,232,249,0.6)]"
                            : "border-white/30 bg-white/12 text-transparent hover:border-cyan-200/70"
                        )}
                      >
                        <Check className="h-3 w-3 stroke-[3]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => openTaskDrawer(task.id)}
                        className="min-w-0 flex-1 cursor-pointer text-right focus-visible:outline-none"
                      >
                        <p
                          className={cn(
                            "text-sm font-semibold",
                            isDone
                              ? "text-white/55 line-through"
                              : "text-white"
                          )}
                        >
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="mt-0.5 truncate text-xs text-white/60">
                            {task.description}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-white/70">
                          <span className="rounded-full border border-white/18 bg-white/10 px-2 py-0.5">
                            {task.category}
                          </span>
                          <span
                            className={cn(
                              "rounded-full px-2 py-0.5",
                              task.priority === "high"
                                ? "bg-rose-400/20 text-rose-200"
                                : "bg-white/8 text-white/75"
                            )}
                          >
                            {PRIORITY_LABELS[task.priority]}
                          </span>
                          {task.time && (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3 w-3 text-cyan-200" />
                              {toPersianDigits(task.time)}
                            </span>
                          )}
                          <span>{toPersianDigits(task.dueDate)}</span>
                          {task.commentsCount > 0 && (
                            <span className="inline-flex items-center gap-1 text-cyan-200">
                              <MessageSquare className="h-3 w-3" />
                              {toPersianDigits(task.commentsCount)}
                            </span>
                          )}
                        </div>
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      {members.length > 0 && (
                        <AvatarStack users={members} max={3} size="sm" />
                      )}
                      <button
                        type="button"
                        onClick={() => cycleStatus(task.id, task.status)}
                        title="تغییر وضعیت"
                        className="cursor-pointer"
                      >
                        <StatusBadge status={task.status} />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditTaskModal(task.id)}
                        aria-label={`ویرایش ${task.title}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/80 hover:bg-white/18 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        aria-label={`حذف ${task.title}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/80 hover:border-rose-300/60 hover:bg-rose-500/25 hover:text-rose-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.li>
                );
              })
            ) : (
              <li className="rounded-2xl border border-white/12 bg-white/5 py-12 text-center text-sm text-white/70">
                هیچ کاری در این بازه یافت نشد.
              </li>
            )}
          </AnimatePresence>
        </ul>
      </div>
    </GlassCard>
  );
}
