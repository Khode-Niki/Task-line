"use client";

import { motion } from "framer-motion";
import { Bell } from "lucide-react";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import {
  selectUnreadNotificationsCount,
  useCollaborationStore,
  useUIStore,
} from "@/store";

/**
 * Header Notification Bell trigger button.
 * Opens the centered Glassmorphic NotificationsModal overlay.
 */
export function NotificationBell() {
  const isOpen = useUIStore((s) => s.isNotificationsOpen);
  const setOpen = useUIStore((s) => s.setNotificationsOpen);
  const notifications = useCollaborationStore((s) => s.notifications);

  const unreadCount = selectUnreadNotificationsCount(notifications);

  return (
    <button
      type="button"
      onClick={() => setOpen(!isOpen)}
      aria-expanded={isOpen}
      aria-haspopup="dialog"
      aria-label={`اعلان‌ها (${toPersianDigits(unreadCount)} خوانده‌نشده)`}
      className={cn(
        "relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl border border-white/28 bg-[#1b2442]/45 text-white backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_10px_28px_-8px_rgba(12,18,40,0.45)] transition-all hover:border-white/45 hover:bg-[#1b2442]/62 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
        isOpen && "border-cyan-200/65 bg-[#1b2442]/70"
      )}
    >
      <Bell className="h-[19px] w-[19px]" />

      {unreadCount > 0 && (
        <motion.span
          key={unreadCount}
          initial={{ scale: 0.6 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -left-1 flex h-5 min-w-5 items-center justify-center rounded-full border border-white/75 bg-gradient-to-tr from-rose-500 to-fuchsia-400 px-1 text-[10px] font-extrabold text-white shadow-[0_0_12px_rgba(244,63,94,0.85)]"
        >
          {toPersianDigits(unreadCount)}
        </motion.span>
      )}
    </button>
  );
}
