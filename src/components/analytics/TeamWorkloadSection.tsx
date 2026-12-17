"use client";

import { motion } from "framer-motion";
import { AlertCircle, CheckCircle2, Sparkles, UserPlus, Users } from "lucide-react";
import { GlassCard, GlassPanel, MemberAvatar } from "@/components/ui";
import { ROLE_LABELS } from "@/data/seed";
import type { AnalyticsSnapshot } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { formatPersianPercent, toPersianDigits } from "@/lib/persian";
import { useUIStore, useWorkspaceStore } from "@/store";

interface TeamWorkloadSectionProps {
  snapshot: AnalyticsSnapshot;
}

export function TeamWorkloadSection({ snapshot }: TeamWorkloadSectionProps) {
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const openWorkspaceModal = useUIStore((s) => s.openWorkspaceModal);

  return (
    <div className="flex flex-col gap-4">
      {/* Team Workload & Bottlenecks Leaderboard */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3.5">
          <div className="flex items-center gap-2">
            <Users className="h-4.5 w-4.5 text-purple-200" />
            <div>
              <h3 className="text-base font-extrabold text-white">
                عملکرد اعضای تیم و گلوگاه‌ها
              </h3>
              <p className="text-[11px] text-white/60">
                توزیع بار کاری و وضعیت پیگیری اعضا در «{activeWorkspace.name}»
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              openWorkspaceModal(
                activeWorkspace.type === "team" ? "invite" : "create"
              )
            }
            className="inline-flex h-8.5 cursor-pointer items-center gap-1.5 rounded-xl border border-white/18 bg-white/10 px-3 text-[11px] font-bold text-cyan-100 transition-colors hover:bg-white/18 hover:text-white"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>
              {activeWorkspace.type === "team"
                ? "دعوت عضو جدید"
                : "ساخت فضای تیمی"}
            </span>
          </button>
        </div>

        <div className="flex flex-col gap-3">
          {snapshot.teamWorkload.map((row) => (
            <div
              key={row.member.id}
              className="flex flex-col gap-3 rounded-2xl border border-white/14 bg-white/[0.05] p-3.5 transition-colors hover:bg-white/[0.08] md:flex-row md:items-center md:justify-between"
            >
              {/* Member Identity */}
              <div className="flex min-w-0 items-center gap-3 md:w-[240px] md:shrink-0">
                <MemberAvatar user={row.member} size="md" showPresence />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-white">
                      {row.member.name}
                    </p>
                    <span className="shrink-0 rounded-full border border-white/18 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/80">
                      {ROLE_LABELS[row.member.role]}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-[11px] text-white/55">
                    {row.member.roleTitle ?? row.member.planLabel ?? "عضو تسک‌لاین"}
                  </p>
                </div>
              </div>

              {/* Numeric Breakdown Pills */}
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                <span className="rounded-xl border border-white/14 bg-white/8 px-2.5 py-1 text-white/85">
                  محول‌شده: <strong>{toPersianDigits(row.assigned)}</strong>
                </span>

                <span className="inline-flex items-center gap-1 rounded-xl border border-emerald-300/30 bg-emerald-400/14 px-2.5 py-1 text-emerald-100">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>
                    تکمیل: <strong>{toPersianDigits(row.completed)}</strong>
                  </span>
                </span>

                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-xl border px-2.5 py-1",
                    row.pending > 0
                      ? "border-amber-300/35 bg-amber-400/15 text-amber-100"
                      : "border-white/12 bg-white/6 text-white/60"
                  )}
                >
                  <AlertCircle className="h-3 w-3" />
                  <span>
                    در انتظار پیگیری:{" "}
                    <strong>{toPersianDigits(row.pending)}</strong>
                  </span>
                </span>
              </div>

              {/* Teammate Progress Bar */}
              <div className="flex items-center gap-3 md:w-[210px] md:shrink-0">
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/12 p-[1px]">
                  <motion.div
                    initial={false}
                    animate={{ width: `${row.completionPercent}%` }}
                    transition={{ type: "spring", stiffness: 150, damping: 24 }}
                    className="h-full rounded-full bg-gradient-to-l from-cyan-200 via-sky-300 to-purple-400 shadow-[0_0_12px_rgba(103,232,249,0.7)]"
                  />
                </div>
                <span
                  dir="ltr"
                  className="w-10 text-left text-xs font-extrabold text-white"
                >
                  {formatPersianPercent(row.completionPercent)}
                </span>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Luminous AI-Style Smart Insight Banner */}
      <GlassPanel
        variant="frosted"
        glow="iridescent"
        brightRefraction
        className="bg-gradient-to-l from-cyan-400/18 via-indigo-500/20 to-fuchsia-500/20 p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/40 bg-gradient-to-br from-cyan-200/85 via-sky-300/80 to-purple-300/85 text-[#131d3b] shadow-[0_0_24px_rgba(103,232,249,0.6)]">
              <Sparkles className="h-5 w-5" />
            </span>

            <div>
              <div className="mb-1 flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold text-cyan-100">
                  تحلیل هوشمند عملکرد
                </span>
                <span className="rounded-full border border-white/25 bg-white/12 px-2 py-0.5 text-[10px] font-semibold text-white/85">
                  به‌روزرسانی زنده
                </span>
              </div>
              <p className="text-xs leading-relaxed font-medium text-white/95 sm:text-[13.5px]">
                {snapshot.smartInsight}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap gap-1.5 sm:flex-col sm:items-end">
            <span className="rounded-full border border-white/25 bg-white/14 px-3 py-1 text-[10.5px] font-bold text-white">
              اوج بازدهی: {snapshot.topWeekdayLabel}
            </span>
            <span className="rounded-full border border-white/25 bg-white/14 px-3 py-1 text-[10.5px] font-bold text-cyan-100">
              دسته برتر: {snapshot.topCategoryName}
            </span>
          </div>
        </div>
      </GlassPanel>
    </div>
  );
}
