"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AnalyticsView } from "@/components/analytics/AnalyticsView";
import { CalendarView } from "@/components/calendar/CalendarView";
import { ChatView } from "@/components/chat/ChatView";
import { BentoGrid } from "@/components/dashboard/BentoGrid";
import { TasksWorkspaceView } from "@/components/dashboard/TasksWorkspaceView";
import { SettingsView } from "@/components/settings/SettingsView";
import { useUIStore } from "@/store";

export function WorkspaceContent() {
  const activeNav = useUIStore((s) => s.activeNav);

  const viewKey =
    activeNav === "settings"
      ? "settings"
      : activeNav === "chat"
        ? "chat"
        : activeNav === "analytics"
          ? "analytics"
          : activeNav === "calendar"
            ? "calendar"
            : activeNav === "tasks"
              ? "tasks"
              : "dashboard";

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={viewKey}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
        className="flex flex-1 flex-col"
      >
        {viewKey === "settings" ? (
          <SettingsView />
        ) : viewKey === "chat" ? (
          <ChatView />
        ) : viewKey === "analytics" ? (
          <AnalyticsView />
        ) : viewKey === "calendar" ? (
          <CalendarView />
        ) : viewKey === "tasks" ? (
          <TasksWorkspaceView />
        ) : (
          <BentoGrid />
        )}
      </motion.div>
    </AnimatePresence>
  );
}
