"use client";

import { useEffect } from "react";
import { useAuthStore, useUIStore } from "@/store";

/**
 * Global Windows-style desktop keyboard shortcuts:
 * - Ctrl + N (or Alt + N): Open "افزودن کار جدید" modal
 * - Ctrl + K: Focus quick task search input in sidebar
 * - Ctrl + , : Toggle "تنظیمات" (Settings) view
 * - Ctrl + 1 : Switch to "داشبورد"
 * - Ctrl + 2 : Switch to "کارها"
 */
export function useGlobalShortcuts(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!useAuthStore.getState().isAuthenticated) return;
      const key = event.key.toLowerCase();
      const target = event.target as HTMLElement | null;
      const isEditable =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      // Ctrl + K -> Quick Search (works even inside inputs)
      if ((event.ctrlKey || event.metaKey) && key === "k") {
        event.preventDefault();
        const searchEl = document.getElementById(
          "taskline-quick-search"
        ) as HTMLInputElement | null;
        if (searchEl) {
          searchEl.focus();
          searchEl.select();
        }
        return;
      }

      // Ctrl + M -> Jump directly to Team Chat ("گفتگوی تیمی")
      if ((event.ctrlKey || event.metaKey) && key === "m") {
        event.preventDefault();
        const ui = useUIStore.getState();
        ui.setActiveNav(ui.activeNav === "chat" ? "dashboard" : "chat");
        return;
      }

      // Ctrl + , -> Toggle Settings
      if ((event.ctrlKey || event.metaKey) && event.key === ",") {
        event.preventDefault();
        const ui = useUIStore.getState();
        ui.setActiveNav(
          ui.activeNav === "settings" ? "dashboard" : "settings"
        );
        return;
      }

      // Ctrl + N or Alt + N -> New Task Modal (Alt+N avoids browser new-window hijack)
      if (
        ((event.ctrlKey || event.metaKey) && key === "n" && !event.shiftKey) ||
        (event.altKey && key === "n")
      ) {
        if (isEditable) return;
        event.preventDefault();
        useUIStore.getState().openCreateTaskModal();
        return;
      }

      // Quick navigation shortcuts (when not typing in a field)
      if ((event.ctrlKey || event.metaKey) && !isEditable) {
        if (key === "1") {
          event.preventDefault();
          useUIStore.getState().setActiveNav("dashboard");
        } else if (key === "2") {
          event.preventDefault();
          useUIStore.getState().setActiveNav("tasks");
        } else if (key === "3") {
          event.preventDefault();
          useUIStore.getState().setActiveNav("calendar");
        } else if (key === "4") {
          event.preventDefault();
          useUIStore.getState().setActiveNav("analytics");
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
