"use client";

import { useEffect } from "react";
import { useGlobalShortcuts } from "@/hooks/useGlobalShortcuts";
import { useSupabaseRealtime } from "@/hooks/useSupabaseRealtime";
import {
  useAuthStore,
  useChatStore,
  useCollaborationStore,
  useSettingsStore,
  useTasksStore,
  useWorkspaceStore,
} from "@/store";

/**
 * Rehydrates all persisted Zustand stores on client mount, activates
 * Supabase Realtime synchronization, and binds global keyboard shortcuts.
 */
export function StoreHydration() {
  useEffect(() => {
    void Promise.all([
      useWorkspaceStore.persist.rehydrate(),
      useTasksStore.persist.rehydrate(),
      useCollaborationStore.persist.rehydrate(),
      useSettingsStore.persist.rehydrate(),
      useChatStore.persist.rehydrate(),
      useAuthStore.persist.rehydrate(),
    ]).finally(() => {
      useAuthStore.getState().markHydrated();
    });
  }, []);

  useSupabaseRealtime();
  useGlobalShortcuts();

  return null;
}
