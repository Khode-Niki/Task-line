"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, MessageSquareText, Search, X } from "lucide-react";
import { MemberAvatar, TaskLineLogo } from "@/components/ui";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import {
  selectTotalUnreadChatCount,
  useChatStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import { NotificationBell } from "./NotificationBell";

/**
 * Compact sticky glass top bar for mobile screens (<768px).
 * Respects iOS notch/Dynamic Island safe areas and provides quick access to:
 * - User avatar / workspace switcher drawer
 * - Expandable 16px anti-zoom quick search input
 * - Real-time Notification Bell modal trigger
 */
export function MobileTopBar() {
  const [searchOpen, setSearchOpen] = useState(false);

  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const activeNav = useUIStore((s) => s.activeNav);
  const setActiveNav = useUIStore((s) => s.setActiveNav);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const setMobileSidebarOpen = useUIStore((s) => s.setMobileSidebarOpen);
  const channels = useChatStore((s) => s.channels);
  const unreadChatCount = selectTotalUnreadChatCount(channels);

  return (
    <header className="sticky top-0 z-30 border-b border-white/15 bg-[#151e3a]/68 px-3.5 pb-2.5 pt-[max(0.7rem,env(safe-area-inset-top))] backdrop-blur-2xl md:hidden">
      <div className="flex items-center justify-between gap-2">
        {/* Right (RTL start): Brand Logo + Avatar & Active Workspace Drawer Trigger */}
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveNav("dashboard")}
            aria-label="صفحه اصلی تسک‌لاین"
            className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl border border-white/18 bg-white/8 transition-transform active:scale-95"
          >
            <TaskLineLogo variant="appIcon" size={32} />
          </button>

          <button
            type="button"
            onClick={() => setMobileSidebarOpen(true)}
            aria-label="باز کردن منو و تعویض فضای کاری"
            className="flex min-h-[44px] min-w-0 cursor-pointer items-center gap-2 rounded-2xl border border-white/18 bg-white/10 py-1 pr-1.5 pl-2.5 text-right transition-colors active:scale-95 hover:bg-white/16"
          >
            <MemberAvatar user={currentUser} size="sm" showPresence />
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-white">
                {activeWorkspace.name}
              </p>
              <p className="truncate text-[10px] font-medium text-white/65">
                {currentUser.name}
              </p>
            </div>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/70" />
          </button>
        </div>

        {/* Left (RTL end): Team Chat Quick Action + Quick Search Toggle + Notification Bell */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() =>
              setActiveNav(activeNav === "chat" ? "dashboard" : "chat")
            }
            aria-label="گفتگوی تیمی"
            className={cn(
              "relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-white/24 bg-[#1b2442]/45 text-white backdrop-blur-xl transition-all active:scale-95",
              activeNav === "chat" &&
                "border-cyan-200/75 bg-cyan-300/24 text-cyan-100"
            )}
          >
            <MessageSquareText className="h-[19px] w-[19px]" />
            {unreadChatCount > 0 && (
              <span className="absolute -top-1 -left-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-white/75 bg-gradient-to-tr from-cyan-300 to-sky-400 px-1 text-[10px] font-extrabold text-[#0f172a] shadow-[0_0_12px_rgba(103,232,249,0.9)]">
                {toPersianDigits(unreadChatCount)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="جستجوی سریع در کارها"
            aria-expanded={searchOpen}
            className={cn(
              "flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-white/24 bg-[#1b2442]/45 text-white backdrop-blur-xl transition-all active:scale-95",
              (searchOpen || searchQuery) &&
                "border-cyan-200/70 bg-cyan-300/20 text-cyan-100"
            )}
          >
            {searchOpen ? (
              <X className="h-[19px] w-[19px]" />
            ) : (
              <Search className="h-[19px] w-[19px]" />
            )}
          </button>

          <NotificationBell />
        </div>
      </div>

      {/* Expandable 16px Mobile Search Field (prevents iOS Safari auto-zoom) */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginTop: 0 }}
            animate={{ opacity: 1, height: "auto", marginTop: 10 }}
            exit={{ opacity: 0, height: 0, marginTop: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-white/55" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جستجو در کارها..."
                aria-label="جستجو در کارها"
                className="h-11 w-full rounded-xl border border-white/22 bg-white/12 pr-10 pl-9 text-base text-white placeholder:text-white/50 focus:border-cyan-300/60 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="پاک کردن جستجو"
                  className="absolute top-1/2 left-2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white/80"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
