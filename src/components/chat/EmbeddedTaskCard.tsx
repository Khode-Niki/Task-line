"use client";

import { ArrowUpLeft, Check, Clock, Flag, Link2Off } from "lucide-react";
import { AvatarStack, StatusBadge } from "@/components/ui";
import { PRIORITY_LABELS } from "@/data/seed";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { EntityId, TaskPriority, User } from "@/types/schema";

interface EmbeddedTaskCardProps {
  taskId: EntityId;
  className?: string;
}

const PRIORITY_BADGE_STYLES: Record<TaskPriority, string> = {
  high: "border-rose-300/45 bg-rose-400/18 text-rose-100",
  medium: "border-amber-200/40 bg-amber-300/16 text-amber-100",
  low: "border-cyan-200/35 bg-cyan-300/14 text-cyan-100",
};

/**
 * Interactive Mini Glass Task Card embedded directly inside a Team Chat message.
 * Synced live with `useTasksStore`: toggling the checkbox completes the task across
 * Dashboard, Calendar, and Analytics immediately; clicking opens the Task Activity Drawer.
 */
export function EmbeddedTaskCard({ taskId, className }: EmbeddedTaskCardProps) {
  const task = useTasksStore((s) => s.tasks.find((t) => t.id === taskId));
  const toggleTaskDone = useTasksStore((s) => s.toggleTaskDone);
  const usersById = useWorkspaceStore((s) => s.usersById);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);
  const showToast = useUIStore((s) => s.showToast);

  if (!task) {
    return (
      <div
        className={cn(
          "mt-2 flex items-center gap-2 rounded-xl border border-white/14 bg-black/20 px-3 py-2 text-[11px] text-white/55",
          className
        )}
      >
        <Link2Off className="h-3.5 w-3.5 shrink-0" />
        <span>این کار از فهرست وظایف حذف شده است.</span>
      </div>
    );
  }

  const isDone = task.status === "done";
  const assigneeIds = getTaskAssigneeIds(task);
  const assignees = assigneeIds
    .map((id) => usersById[id])
    .filter((u): u is User => Boolean(u));

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleTaskDone(task.id);
    showToast(
      isDone ? "وضعیت کار به حالت فعال برگشت" : "کار با موفقیت تکمیل شد ✓",
      "success"
    );
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => openTaskDrawer(task.id)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openTaskDrawer(task.id);
        }
      }}
      className={cn(
        "group/task mt-2.5 flex cursor-pointer flex-col gap-2 rounded-2xl border border-white/24 bg-[#121a36]/62 p-2.5 text-right shadow-[0_10px_24px_-10px_rgba(6,10,28,0.7),inset_0_1px_0_rgba(255,255,255,0.28)] backdrop-blur-xl transition-all hover:border-cyan-200/50 hover:bg-[#162044]/75",
        isDone && "border-emerald-300/35 bg-emerald-950/28",
        className
      )}
    >
      {/* Top Row: Live Checkbox + Title + Open Drawer Hint */}
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={handleToggle}
          aria-label={isDone ? "تغییر وضعیت به ناتمام" : "تکمیل کار"}
          aria-pressed={isDone}
          className={cn(
            "mt-0.5 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all active:scale-90",
            isDone
              ? "border-emerald-200/80 bg-gradient-to-br from-emerald-300 to-cyan-300 text-[#0f172a] shadow-[0_0_12px_rgba(52,211,153,0.65)]"
              : "border-white/40 bg-white/10 text-transparent hover:border-cyan-200/80 hover:bg-cyan-300/20"
          )}
        >
          <Check className="h-3.5 w-3.5 stroke-[3]" />
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p
              className={cn(
                "text-xs font-bold leading-snug text-white transition-colors",
                isDone && "text-white/55 line-through"
              )}
            >
              {task.title}
            </p>
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/8 text-white/60 transition-colors group-hover/task:border-cyan-200/45 group-hover/task:text-cyan-100">
              <ArrowUpLeft className="h-3 w-3" />
            </span>
          </div>

          {/* Meta Row: Priority + Category + Time */}
          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                PRIORITY_BADGE_STYLES[task.priority]
              )}
            >
              <Flag className="h-2.5 w-2.5" />
              <span>{PRIORITY_LABELS[task.priority]}</span>
            </span>

            <span className="rounded-full border border-white/18 bg-white/10 px-2 py-0.5 text-[10px] font-medium text-white/80">
              {task.category}
            </span>

            {task.time && (
              <span className="inline-flex items-center gap-1 text-[10px] text-white/65">
                <Clock className="h-2.5 w-2.5 text-cyan-200/80" />
                <span>{toPersianDigits(task.time)}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Status Badge + Assignees */}
      <div className="flex items-center justify-between gap-2 border-t border-white/10 pt-2">
        <StatusBadge status={task.status} />

        {assignees.length > 0 ? (
          <AvatarStack users={assignees} max={3} size="xs" />
        ) : (
          <span className="text-[10px] text-white/45">بدون مسئول</span>
        )}
      </div>
    </div>
  );
}
