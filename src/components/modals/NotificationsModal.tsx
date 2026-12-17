"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bell,
  CheckCheck,
  MessageSquare,
  RefreshCw,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { GlassPanel, MemberAvatar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import {
  selectUnreadNotificationsCount,
  useCollaborationStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { AppNotification, NotificationType } from "@/types/schema";

const NOTIFICATION_ICONS: Record<NotificationType, typeof Bell> = {
  assigned: UserPlus,
  status_changed: RefreshCw,
  commented: MessageSquare,
  invite: Users,
};

export function NotificationsModal() {
  const [filterTab, setFilterTab] = useState<"all" | "unread">("all");

  const isOpen = useUIStore((s) => s.isNotificationsOpen);
  const setOpen = useUIStore((s) => s.setNotificationsOpen);
  const openTaskDrawer = useUIStore((s) => s.openTaskDrawer);

  const notifications = useCollaborationStore((s) => s.notifications);
  const markNotificationRead = useCollaborationStore(
    (s) => s.markNotificationRead
  );
  const markAllNotificationsRead = useCollaborationStore(
    (s) => s.markAllNotificationsRead
  );

  const usersById = useWorkspaceStore((s) => s.usersById);
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);

  const unreadCount = selectUnreadNotificationsCount(notifications);
  const visibleNotifications =
    filterTab === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, setOpen]);

  const handleNotificationClick = (item: AppNotification) => {
    markNotificationRead(item.id);
    setActiveWorkspace(item.workspaceId);
    setOpen(false);
    if (item.taskId) {
      openTaskDrawer(item.taskId);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 md:items-center md:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="notifications-modal-title"
        >
          {/* Frosted Aurora Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 bg-[#080d1e]/60 backdrop-blur-md"
          />

          {/* Slide-Up Glass Bottom Sheet (mobile) / Centered Modal (desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="relative z-10 w-full md:max-w-[500px]"
          >
            <GlassPanel
              variant="sidebar"
              glow="iridescent"
              brightRefraction
              className="flex max-h-[86dvh] flex-col rounded-t-[28px] rounded-b-none bg-[#161f3d]/92 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_32px_90px_-12px_rgba(6,10,24,0.85)] backdrop-blur-2xl md:max-h-[84vh] md:rounded-[24px] md:p-6"
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/30 md:hidden"
              />
              {/* Modal Header */}
              <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/14 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-rose-400/80 via-fuchsia-400/80 to-purple-400/85 text-white shadow-[0_4px_14px_rgba(244,63,94,0.35)]">
                    <Bell className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2
                        id="notifications-modal-title"
                        className="text-base font-extrabold text-white"
                      >
                        اعلان‌های زنده
                      </h2>
                      {unreadCount > 0 && (
                        <span className="rounded-full bg-rose-400/25 px-2 py-0.5 text-[10.5px] font-bold text-rose-200">
                          {toPersianDigits(unreadCount)} جدید
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-[11px] text-white/60">
                      تغییرات وضعیت، ارجاع کارها و پیام‌های پیگیری تیم‌ها
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="بستن اعلان‌ها"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/75 transition-colors hover:bg-white/18 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Filter Tabs + Mark All Read */}
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1 rounded-xl border border-white/15 bg-white/8 p-1">
                  <button
                    type="button"
                    onClick={() => setFilterTab("all")}
                    className={cn(
                      "h-7.5 cursor-pointer rounded-lg px-3 text-xs font-bold transition-all",
                      filterTab === "all"
                        ? "glass-segmented-active text-[#141d38]"
                        : "text-white/75 hover:text-white"
                    )}
                  >
                    همه ({toPersianDigits(notifications.length)})
                  </button>
                  <button
                    type="button"
                    onClick={() => setFilterTab("unread")}
                    className={cn(
                      "h-7.5 cursor-pointer rounded-lg px-3 text-xs font-bold transition-all",
                      filterTab === "unread"
                        ? "glass-segmented-active text-[#141d38]"
                        : "text-white/75 hover:text-white"
                    )}
                  >
                    خوانده‌نشده ({toPersianDigits(unreadCount)})
                  </button>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-200/30 bg-cyan-300/12 px-3 py-1.5 text-[11px] font-semibold text-cyan-100 transition-colors hover:bg-cyan-300/22 hover:text-white"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    <span>خواندن همه</span>
                  </button>
                )}
              </div>

              {/* Notifications List */}
              <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto pl-0.5">
                {visibleNotifications.length > 0 ? (
                  visibleNotifications.map((item) => {
                    const actor = usersById[item.actorId];
                    const ws = workspaces.find((w) => w.id === item.workspaceId);
                    const TypeIcon = NOTIFICATION_ICONS[item.type];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNotificationClick(item)}
                        className={cn(
                          "flex w-full cursor-pointer items-start gap-3 rounded-2xl border p-3 text-right transition-all",
                          item.isRead
                            ? "border-white/10 bg-white/[0.04] hover:bg-white/[0.09]"
                            : "border-cyan-200/30 bg-cyan-300/12 hover:bg-cyan-300/20"
                        )}
                      >
                        <MemberAvatar user={actor} size="md" showPresence />

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-white">
                              <TypeIcon className="h-3.5 w-3.5 shrink-0 text-cyan-200" />
                              <span className="truncate">{item.title}</span>
                            </span>
                            <span className="shrink-0 text-[10px] text-white/55">
                              {toPersianDigits(item.timeLabel)}
                            </span>
                          </div>

                          <p className="mt-1 text-xs leading-relaxed text-white/80">
                            {item.message}
                          </p>

                          {ws && (
                            <span className="mt-2 inline-block rounded-full border border-white/15 bg-white/8 px-2 py-0.5 text-[10px] font-medium text-white/70">
                              {ws.name}
                            </span>
                          )}
                        </div>

                        {!item.isRead && (
                          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(103,232,249,0.9)]" />
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] py-12 text-center text-xs text-white/60">
                    {filterTab === "unread"
                      ? "همه اعلان‌ها خوانده شده‌اند."
                      : "اعلان جدیدی وجود ندارد."}
                  </div>
                )}
              </div>
            </GlassPanel>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
