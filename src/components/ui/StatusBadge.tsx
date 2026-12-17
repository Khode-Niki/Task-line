import { STATUS_LABELS } from "@/data/seed";
import { cn } from "@/lib/cn";
import type { TaskStatus } from "@/types/schema";

const STATUS_BADGE_STYLES: Record<TaskStatus, string> = {
  todo: "border-white/22 bg-white/10 text-white/80",
  in_progress:
    "border-cyan-200/45 bg-cyan-300/18 text-cyan-100 shadow-[0_0_10px_rgba(103,232,249,0.2)]",
  review:
    "border-amber-200/50 bg-amber-300/20 text-amber-100 shadow-[0_0_10px_rgba(251,191,36,0.2)]",
  done: "border-emerald-200/45 bg-emerald-300/18 text-emerald-100 shadow-[0_0_10px_rgba(52,211,153,0.2)]",
};

const STATUS_DOT_STYLES: Record<TaskStatus, string> = {
  todo: "bg-white/60",
  in_progress: "bg-cyan-300",
  review: "bg-amber-300",
  done: "bg-emerald-300",
};

export interface StatusBadgeProps {
  status: TaskStatus;
  tone?: "dark" | "light";
  className?: string;
}

const LIGHT_TONE_STYLES: Record<TaskStatus, string> = {
  todo: "border-[#1b2442]/18 bg-white/45 text-[#1b2442]",
  in_progress: "border-sky-500/35 bg-sky-200/75 text-[#0e345c]",
  review: "border-amber-500/35 bg-amber-200/80 text-[#5c3208]",
  done: "border-emerald-500/35 bg-emerald-200/75 text-[#0d4534]",
};

export function StatusBadge({
  status,
  tone = "dark",
  className,
}: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md",
        tone === "light"
          ? LIGHT_TONE_STYLES[status]
          : STATUS_BADGE_STYLES[status],
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT_STYLES[status])}
      />
      <span>{STATUS_LABELS[status]}</span>
    </span>
  );
}
