"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronsUpDown,
  Plus,
  User as UserIcon,
  UserPlus,
  Users,
} from "lucide-react";
import { AvatarStack } from "@/components/ui";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import { useTasksStore, useUIStore, useWorkspaceStore } from "@/store";
import type { Workspace } from "@/types/schema";

const WORKSPACE_ICON_BG: Record<NonNullable<Workspace["accentColor"]>, string> = {
  cyan: "from-cyan-300/80 to-sky-400/80 text-[#0e203d]",
  purple: "from-purple-300/85 to-indigo-400/85 text-[#1b123b]",
  pink: "from-pink-300/85 to-fuchsia-400/85 text-[#36102c]",
  emerald: "from-emerald-300/85 to-teal-400/85 text-[#0b2d26]",
};

export function WorkspaceSwitcher() {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);
  const connectionState = useWorkspaceStore((s) => s.connectionState);
  const setSelectedCategory = useTasksStore((s) => s.setSelectedCategory);
  const openWorkspaceModal = useUIStore((s) => s.openWorkspaceModal);
  const closeTaskDrawer = useUIStore((s) => s.closeTaskDrawer);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen]);

  const handleSelectWorkspace = (workspaceId: string) => {
    setActiveWorkspace(workspaceId);
    setSelectedCategory(null);
    closeTaskDrawer();
    setIsOpen(false);
  };

  const accent = activeWorkspace.accentColor ?? "cyan";

  return (
    <div ref={containerRef} className="relative mb-4">
      {/* Sleek Glass Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        className={cn(
          "flex w-full cursor-pointer items-center justify-between gap-2.5 rounded-2xl border border-white/22 bg-white/10 px-3 py-2.5 text-right backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.34)] transition-all hover:border-white/38 hover:bg-white/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
          isOpen && "border-cyan-200/50 bg-white/18"
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-[0_4px_14px_rgba(15,23,42,0.35),inset_0_1px_0_rgba(255,255,255,0.7)]",
              WORKSPACE_ICON_BG[accent]
            )}
          >
            {activeWorkspace.type === "personal" ? (
              <UserIcon className="h-4.5 w-4.5 stroke-[2.3]" />
            ) : (
              <Users className="h-4.5 w-4.5 stroke-[2.3]" />
            )}
          </span>

          <div className="min-w-0">
            <p className="truncate text-[13.5px] font-bold text-white">
              {activeWorkspace.name}
            </p>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-white/65">
              <span>
                {activeWorkspace.type === "personal"
                  ? "فضای شخصی"
                  : `${toPersianDigits(activeWorkspace.members.length)} عضو تیم`}
              </span>
              <span
                title={
                  connectionState === "live"
                    ? "متصل به Supabase Realtime"
                    : "ذخیره‌سازی محلی + آماده اتصال Supabase"
                }
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  connectionState === "live"
                    ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
                    : "bg-cyan-300/80"
                )}
              />
            </div>
          </div>
        </div>

        <ChevronsUpDown className="h-4 w-4 shrink-0 text-white/65" />
      </button>

      {/* Glass Dropdown Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            role="listbox"
            className="glass-refraction-border glass-refraction-border-bright absolute top-[calc(100%+8px)] right-0 left-0 z-40 overflow-hidden rounded-[20px] bg-[#18213e]/92 p-2 shadow-[0_24px_60px_-10px_rgba(6,10,24,0.82)] backdrop-blur-2xl"
          >
            <div className="px-2.5 py-1.5 text-[10.5px] font-semibold text-white/55">
              فضاهای کاری شما
            </div>

            <div className="flex max-h-[210px] flex-col gap-1 overflow-y-auto">
              {workspaces.map((ws) => {
                const isSelected = ws.id === activeWorkspace.id;
                const wsAccent = ws.accentColor ?? "purple";
                return (
                  <button
                    key={ws.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectWorkspace(ws.id)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-right transition-all",
                      isSelected
                        ? "bg-white/18 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28)]"
                        : "text-white/80 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br",
                          WORKSPACE_ICON_BG[wsAccent]
                        )}
                      >
                        {ws.type === "personal" ? (
                          <UserIcon className="h-3.5 w-3.5 stroke-[2.3]" />
                        ) : (
                          <Users className="h-3.5 w-3.5 stroke-[2.3]" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold">{ws.name}</p>
                        <p className="text-[10px] text-white/55">
                          {ws.type === "personal"
                            ? "شخصی"
                            : `${toPersianDigits(ws.members.length)} عضو`}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {ws.type === "team" && (
                        <AvatarStack users={ws.members} max={2} size="xs" />
                      )}
                      {isSelected && (
                        <Check className="h-3.5 w-3.5 text-cyan-200" />
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Divider + Create Team / Invite Actions */}
            <div className="mt-2 flex flex-col gap-1 border-t border-white/14 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  openWorkspaceModal("create");
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-cyan-100 transition-colors hover:bg-cyan-300/18 hover:text-white"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>ساخت تیم جدید</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  openWorkspaceModal("invite");
                }}
                className="flex w-full cursor-pointer items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-purple-100 transition-colors hover:bg-purple-300/18 hover:text-white"
              >
                <UserPlus className="h-3.5 w-3.5" />
                <span>دعوت عضو با ایمیل / لینک</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
