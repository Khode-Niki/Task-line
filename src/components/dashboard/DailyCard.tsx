"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, MessageSquare, Pencil, Plus, Trash2, X } from "lucide-react";
import { AvatarStack, GlassCard, StatusBadge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatPersianPercent, toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  selectFilteredTasks,
  selectHorizonCompletionPercent,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { User } from "@/types/schema";

function GlassCheckbox({ checked }: { checked: boolean }) {
  return (
    <motion.span
      whileTap={{ scale: 0.86 }}
      className={cn(
        "mt-0.5 flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border transition-all duration-300",
        checked
          ? "border-white/80 bg-gradient-to-br from-cyan-200 via-sky-300 to-purple-300 text-[#131d3b] shadow-[0_0_16px_rgba(103,232,249,0.68),inset_0_1px_0_rgba(255,255,255,0.85)]"
          : "border-white/30 bg-white/16 text-white/75 shadow-[inset_0_1px_0_rgba(255,255,255,0.38)] hover:border-cyan-200/60 hover:bg-white/24"
      )}
    >
      <svg
        viewBox="0 0 14 14"
        fill="none"
        className="h-3 w-3"
        aria-hidden="true"
      >
        <motion.path
          d="M2.8 7.3L5.6 10.1L11.2 4.2"
          stroke="currentColor"
          strokeWidth={checked ? 2.4 : 2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={false}
          animate={{
            pathLength: 1,
            opacity: checked ? 1 : 0.72,
            scale: checked ? 1.05 : 0.94,
          }}
          transition={{ type: "spring", stiffness: 460, damping: 28 }}
        />
      </svg>
    </motion.span>
  );
}

export function DailyCard() {
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const usersById = useWorkspaceStore((s) => s.usersById);
  const tasks = useTasksStore((s) => s.tasks);
  const selectedCategory = useTasksStore((s) => s.selectedCategory);
  const setSelectedCategory = useTasksStore((s) => s.setSelectedCategory);
  const toggleTaskDone = useTasksStore((s) => s.toggleTaskDone);
  const deleteTask = useTasksStore((s) => s.deleteTask);

  const activeTimeframe = useUIStore((s) => s.activeTimeframe);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const openEditTaskModal = useUIStore((s) => s.openEditTaskModal);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  const isFocused = activeTimeframe === "daily";

  const visibleTasks = selectFilteredTasks(tasks, {
    workspaceId: activeWorkspace.id,
    horizon: "daily",
    category: selectedCategory,
    searchQuery,
  });

  const { percent: progressPercent, done, total } =
    selectHorizonCompletionPercent(tasks, activeWorkspace.id, "daily");

  return (
    <GlassCard
      variant="dark"
      edgeGlint="cyan-right"
      highlighted={isFocused}
      className={cn(
        "h-full min-h-[395px] justify-between p-5 sm:p-6",
        !isFocused && "opacity-[0.92] hover:opacity-100"
      )}
    >
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-white">روزانه</h2>

          <div className="flex items-center gap-1.5">
            {selectedCategory ? (
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cyan-200/40 bg-cyan-300/15 px-2.5 py-0.5 text-[11px] font-medium text-cyan-100 transition-colors hover:bg-cyan-300/25"
              >
                <span>{selectedCategory}</span>
                <X className="h-3 w-3" />
              </button>
            ) : (
              <span className="rounded-full border border-white/15 bg-white/8 px-2.5 py-0.5 text-[11px] font-medium text-white/75">
                {toPersianDigits(done)} از {toPersianDigits(total)}
              </span>
            )}

            <button
              type="button"
              onClick={() => openCreateTaskModal("daily")}
              title="افزودن کار روزانه"
              aria-label="افزودن کار روزانه"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/10 text-white/80 transition-all hover:border-cyan-200/50 hover:bg-white/20 hover:text-white"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Interactive Daily Tasks List */}
        <ul className="flex flex-1 flex-col gap-2 overflow-y-auto pl-0.5">
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleTasks.length > 0 ? (
              visibleTasks.map((task) => {
                const isDone = task.status === "done";
                const showHighPriority = task.priority === "high";
                const memberList = getTaskAssigneeIds(task)
                  .map((id) => usersById[id])
                  .filter((u): u is User => Boolean(u));

                return (
                  <motion.li
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 32,
                    }}
                    className={cn(
                      "group relative flex items-start gap-2.5 rounded-2xl px-2.5 py-2.5 transition-all duration-200 hover:bg-white/[0.09]",
                      isDone && "bg-white/[0.03]"
                    )}
                  >
                    {/* Toggle Complete Checkbox (44px touch hit target on mobile) */}
                    <button
                      type="button"
                      onClick={() => toggleTaskDone(task.id)}
                      aria-pressed={isDone}
                      aria-label={
                        isDone
                          ? `بازگردانی ${task.title}`
                          : `تکمیل ${task.title}`
                      }
                      className="-m-2 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center focus-visible:outline-none"
                    >
                      <GlassCheckbox checked={isDone} />
                    </button>

                    {/* Click Task Body to Open Left Follow-Up & Activity Drawer */}
                    <button
                      type="button"
                      onClick={() => openTaskDrawer(task.id)}
                      className="min-w-0 flex-1 cursor-pointer text-right focus-visible:outline-none"
                    >
                      <p
                        className={cn(
                          "text-[13.5px] leading-snug font-medium transition-all duration-200",
                          isDone
                            ? "text-white/55 line-through decoration-cyan-200/45"
                            : "text-white/95 group-hover:text-white"
                        )}
                      >
                        {task.title}
                      </p>

                      {(showHighPriority || task.time) && (
                        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-white/65">
                          {showHighPriority && (
                            <span className="flex items-center gap-1">
                              <span>برچسب:</span>
                              <span className="font-semibold text-rose-300 drop-shadow-[0_0_8px_rgba(251,113,133,0.35)]">
                                اولویت بالا
                              </span>
                            </span>
                          )}

                          {task.time && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-cyan-200/75" />
                              <span>{toPersianDigits(task.time)}</span>
                            </span>
                          )}
                        </div>
                      )}

                      {/* Status Badge + Overlapping Member Avatars + Comments Count */}
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <StatusBadge status={task.status} />
                          {task.commentsCount > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/14 bg-white/8 px-1.5 py-0.5 text-[10px] font-medium text-white/75">
                              <MessageSquare className="h-2.5 w-2.5 text-cyan-200" />
                              <span>{toPersianDigits(task.commentsCount)}</span>
                            </span>
                          )}
                        </div>

                        {memberList.length > 0 && (
                          <AvatarStack users={memberList} max={3} size="xs" />
                        )}
                      </div>
                    </button>

                    {/* Touch-Accessible Edit / Delete Controls (always visible on mobile/tablet, hover on desktop) */}
                    <div className="flex shrink-0 flex-col gap-1.5 opacity-100 transition-opacity duration-150 lg:gap-1 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => openEditTaskModal(task.id)}
                        title="ویرایش کار"
                        aria-label={`ویرایش ${task.title}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white/80 transition-colors hover:border-cyan-200/50 hover:bg-white/20 hover:text-white lg:h-6 lg:w-6 lg:rounded-lg"
                      >
                        <Pencil className="h-3.5 w-3.5 lg:h-3 lg:w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        title="حذف کار"
                        aria-label={`حذف ${task.title}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/10 text-white/80 transition-colors hover:border-rose-300/60 hover:bg-rose-500/25 hover:text-rose-100 lg:h-6 lg:w-6 lg:rounded-lg"
                      >
                        <Trash2 className="h-3.5 w-3.5 lg:h-3 lg:w-3" />
                      </button>
                    </div>
                  </motion.li>
                );
              })
            ) : (
              <motion.li
                key="empty-daily"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl border border-white/12 bg-white/5 px-4 py-7 text-center text-xs text-white/70"
              >
                <p>کاری با این فیلتر پیدا نشد.</p>
                <div className="mt-2.5 flex items-center justify-center gap-3">
                  {selectedCategory && (
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(null)}
                      className="cursor-pointer text-cyan-200 underline underline-offset-4 hover:text-white"
                    >
                      حذف فیلتر
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => openCreateTaskModal("daily")}
                    className="cursor-pointer text-purple-200 underline underline-offset-4 hover:text-white"
                  >
                    + افزودن کار روزانه
                  </button>
                </div>
              </motion.li>
            )}
          </AnimatePresence>
        </ul>
      </div>

      {/* Bottom Progress Bar */}
      <div className="mt-4 border-t border-white/15 pt-4">
        <div className="mb-2.5 flex items-center justify-between text-xs font-medium text-white/92">
          <span className="inline-flex items-center gap-1">
            <span>پیشرفت امروز:</span>
            <span dir="ltr" className="inline-block font-bold">
              {formatPersianPercent(progressPercent)}
            </span>
          </span>
          <span className="text-[11px] text-cyan-200/80">
            {total === 0
              ? "آماده برنامه‌ریزی"
              : progressPercent === 100
                ? "همه کارها تکمیل شد!"
                : `${toPersianDigits(total - done)} کار مانده`}
          </span>
        </div>

        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/12 p-[1px] shadow-[inset_0_1px_2px_rgba(0,0,0,0.32)]">
          <motion.div
            initial={false}
            animate={{ width: `${progressPercent}%` }}
            transition={{ type: "spring", stiffness: 180, damping: 24 }}
            className="relative h-full rounded-full bg-gradient-to-l from-cyan-200 via-sky-300 to-purple-400 shadow-[0_0_18px_rgba(103,232,249,0.8)]"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-1 top-0 h-[1px] rounded-full bg-white/75"
            />
          </motion.div>
        </div>
      </div>
    </GlassCard>
  );
}
