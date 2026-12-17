"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  GlassBlurLevel,
  MeshThemeId,
  NotificationPreferences,
  SettingsTabId,
  TaskHorizon,
  TimeFormat,
  UIDensity,
  WeekStartDay,
} from "@/types/schema";
import { clientLocalStorage } from "./storage";

export interface SettingsData {
  meshTheme: MeshThemeId;
  glassBlur: GlassBlurLevel;
  uiDensity: UIDensity;
  reducedMotion: boolean;
  weekStartDay: WeekStartDay;
  timeFormat: TimeFormat;
  defaultHorizon: TaskHorizon;
  focusWorkMinutes: number;
  focusBreakMinutes: number;
  notifications: NotificationPreferences;
}

export const DEFAULT_SETTINGS: SettingsData = {
  meshTheme: "aurora",
  glassBlur: "medium",
  uiDensity: "comfortable",
  reducedMotion: false,
  weekStartDay: "saturday",
  timeFormat: "24h",
  defaultHorizon: "daily",
  focusWorkMinutes: 25,
  focusBreakMinutes: 5,
  notifications: {
    dailyReminders: true,
    deadlineAlerts: true,
    taskAssignedAlerts: true,
    weeklyDigest: false,
    completionSound: true,
  },
};

interface SettingsState extends SettingsData {
  activeSettingsTab: SettingsTabId;

  setActiveSettingsTab: (tab: SettingsTabId) => void;
  setMeshTheme: (theme: MeshThemeId) => void;
  setGlassBlur: (level: GlassBlurLevel) => void;
  setUIDensity: (density: UIDensity) => void;
  setReducedMotion: (enabled: boolean) => void;
  setWeekStartDay: (day: WeekStartDay) => void;
  setTimeFormat: (format: TimeFormat) => void;
  setDefaultHorizon: (horizon: TaskHorizon) => void;
  setFocusDurations: (workMinutes: number, breakMinutes: number) => void;
  toggleNotificationPref: (key: keyof NotificationPreferences) => void;
  importSettings: (incoming: Partial<SettingsData>) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,
      activeSettingsTab: "profile",

      setActiveSettingsTab: (activeSettingsTab) => set({ activeSettingsTab }),
      setMeshTheme: (meshTheme) => set({ meshTheme }),
      setGlassBlur: (glassBlur) => set({ glassBlur }),
      setUIDensity: (uiDensity) => set({ uiDensity }),
      setReducedMotion: (reducedMotion) => set({ reducedMotion }),
      setWeekStartDay: (weekStartDay) => set({ weekStartDay }),
      setTimeFormat: (timeFormat) => set({ timeFormat }),
      setDefaultHorizon: (defaultHorizon) => set({ defaultHorizon }),
      setFocusDurations: (focusWorkMinutes, focusBreakMinutes) =>
        set({
          focusWorkMinutes: Math.max(5, Math.min(90, focusWorkMinutes)),
          focusBreakMinutes: Math.max(1, Math.min(30, focusBreakMinutes)),
        }),
      toggleNotificationPref: (key) =>
        set((state) => ({
          notifications: {
            ...state.notifications,
            [key]: !state.notifications[key],
          },
        })),
      importSettings: (incoming) =>
        set((state) => ({
          ...state,
          ...incoming,
          notifications: {
            ...state.notifications,
            ...(incoming.notifications ?? {}),
          },
        })),
      resetSettings: () =>
        set({
          ...DEFAULT_SETTINGS,
          activeSettingsTab: "profile",
        }),
    }),
    {
      name: "taskline-settings-v1",
      storage: clientLocalStorage,
      skipHydration: true,
      partialize: (state) => ({
        meshTheme: state.meshTheme,
        glassBlur: state.glassBlur,
        uiDensity: state.uiDensity,
        reducedMotion: state.reducedMotion,
        weekStartDay: state.weekStartDay,
        timeFormat: state.timeFormat,
        defaultHorizon: state.defaultHorizon,
        focusWorkMinutes: state.focusWorkMinutes,
        focusBreakMinutes: state.focusBreakMinutes,
        notifications: state.notifications,
      }),
    }
  )
);
