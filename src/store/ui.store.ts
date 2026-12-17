"use client";

import { create } from "zustand";
import { getTodayJalali, shiftJalaliMonth } from "@/lib/jalali";
import type {
  EntityId,
  NavigationSection,
  TaskHorizon,
  WindowDisplayMode,
} from "@/types/schema";

import { useSettingsStore } from "./settings.store";

export interface ToastMessage {
  id: number;
  message: string;
  tone: "success" | "info" | "danger";
}

interface UIState {
  activeNav: NavigationSection;
  activeTimeframe: TaskHorizon;
  searchQuery: string;
  windowMode: WindowDisplayMode;
  isMobileSidebarOpen: boolean;

  // Bento dashboard interactive states (synced dynamically to live Jalali Today)
  selectedWeekDayIndex: number | null;
  viewedMonthYear: number;
  viewedMonthNumber: number;
  monthSlideDirection: 1 | -1;
  selectedCalendarDay: number | null;

  // Task CRUD Modal state
  isTaskModalOpen: boolean;
  editingTaskId: EntityId | null;
  modalDefaultHorizon: TaskHorizon | null;
  modalDefaultDueDate: string | null;
  modalDefaultTime: string | null;
  modalDefaultTitle: string | null;
  modalDefaultAssigneeIds: EntityId[] | null;

  // Left Slide-over Follow-up & Activity Drawer
  activeDrawerTaskId: EntityId | null;

  // Team Workspace Create / Invite Modal
  isWorkspaceModalOpen: boolean;
  workspaceModalTab: "create" | "invite";

  // Header Notifications Popover
  isNotificationsOpen: boolean;

  // Global Glass Toast Notification
  toast: ToastMessage | null;

  setActiveNav: (section: NavigationSection) => void;
  setActiveTimeframe: (timeframe: TaskHorizon) => void;
  setSearchQuery: (query: string) => void;
  toggleWindowMode: () => void;
  setMobileSidebarOpen: (open: boolean) => void;

  setSelectedWeekDayIndex: (index: number | null) => void;
  prevMonth: () => void;
  nextMonth: () => void;
  jumpToTodayMonth: () => void;
  setSelectedCalendarDay: (day: number | null) => void;

  openCreateTaskModal: (
    defaultHorizon?: TaskHorizon,
    options?: {
      dueDate?: string;
      time?: string;
      title?: string;
      assigneeIds?: EntityId[];
    }
  ) => void;
  openEditTaskModal: (taskId: EntityId) => void;
  closeTaskModal: () => void;

  openTaskDrawer: (taskId: EntityId) => void;
  closeTaskDrawer: () => void;

  openWorkspaceModal: (tab?: "create" | "invite") => void;
  closeWorkspaceModal: () => void;

  setNotificationsOpen: (open: boolean) => void;
  showToast: (message: string, tone?: ToastMessage["tone"]) => void;
  dismissToast: () => void;
}

export const useUIStore = create<UIState>((set) => {
  const initialToday = getTodayJalali();
  return {
    activeNav: "dashboard",
    activeTimeframe: "daily",
    searchQuery: "",
    windowMode: "floating",
    isMobileSidebarOpen: false,

    selectedWeekDayIndex: null,
    viewedMonthYear: initialToday.jy,
    viewedMonthNumber: initialToday.jm,
    monthSlideDirection: 1,
    selectedCalendarDay: null,

  isTaskModalOpen: false,
  editingTaskId: null,
  modalDefaultHorizon: null,
  modalDefaultDueDate: null,
  modalDefaultTime: null,
  modalDefaultTitle: null,
  modalDefaultAssigneeIds: null,

  activeDrawerTaskId: null,

  isWorkspaceModalOpen: false,
  workspaceModalTab: "create",

  isNotificationsOpen: false,
  toast: null,

  setActiveNav: (section) =>
    set({ activeNav: section, isMobileSidebarOpen: false }),
  setActiveTimeframe: (timeframe) => set({ activeTimeframe: timeframe }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  toggleWindowMode: () =>
    set((state) => ({
      windowMode: state.windowMode === "floating" ? "maximized" : "floating",
    })),
  setMobileSidebarOpen: (open) => set({ isMobileSidebarOpen: open }),

  setSelectedWeekDayIndex: (index) =>
    set({
      selectedWeekDayIndex: index,
    }),

  prevMonth: () =>
    set((state) => {
      const next = shiftJalaliMonth(
        state.viewedMonthYear,
        state.viewedMonthNumber,
        -1
      );
      return {
        viewedMonthYear: next.jy,
        viewedMonthNumber: next.jm,
        monthSlideDirection: -1,
        selectedCalendarDay: null,
      };
    }),

  nextMonth: () =>
    set((state) => {
      const next = shiftJalaliMonth(
        state.viewedMonthYear,
        state.viewedMonthNumber,
        1
      );
      return {
        viewedMonthYear: next.jy,
        viewedMonthNumber: next.jm,
        monthSlideDirection: 1,
        selectedCalendarDay: null,
      };
    }),

  jumpToTodayMonth: () =>
    set((state) => {
      const today = getTodayJalali();
      const currTotal = state.viewedMonthYear * 12 + state.viewedMonthNumber;
      const targetTotal = today.jy * 12 + today.jm;
      return {
        viewedMonthYear: today.jy,
        viewedMonthNumber: today.jm,
        monthSlideDirection: targetTotal >= currTotal ? 1 : -1,
        selectedCalendarDay: today.jd,
      };
    }),

  setSelectedCalendarDay: (day) =>
    set({
      selectedCalendarDay: day,
    }),

  openCreateTaskModal: (defaultHorizon, options) =>
    set(() => ({
      isTaskModalOpen: true,
      editingTaskId: null,
      modalDefaultHorizon:
        defaultHorizon ?? useSettingsStore.getState().defaultHorizon,
      modalDefaultDueDate: options?.dueDate ?? null,
      modalDefaultTime: options?.time ?? null,
      modalDefaultTitle: options?.title ?? null,
      modalDefaultAssigneeIds: options?.assigneeIds ?? null,
      isMobileSidebarOpen: false,
    })),

  openEditTaskModal: (taskId) =>
    set({
      isTaskModalOpen: true,
      editingTaskId: taskId,
      modalDefaultHorizon: null,
      modalDefaultDueDate: null,
      modalDefaultTime: null,
      modalDefaultTitle: null,
      modalDefaultAssigneeIds: null,
    }),

  closeTaskModal: () =>
    set({
      isTaskModalOpen: false,
      editingTaskId: null,
      modalDefaultHorizon: null,
      modalDefaultDueDate: null,
      modalDefaultTime: null,
      modalDefaultTitle: null,
      modalDefaultAssigneeIds: null,
    }),

  openTaskDrawer: (taskId) =>
    set({
      activeDrawerTaskId: taskId,
      isNotificationsOpen: false,
  toast: null,
    }),

  closeTaskDrawer: () => set({ activeDrawerTaskId: null }),

  openWorkspaceModal: (tab = "create") =>
    set({
      isWorkspaceModalOpen: true,
      workspaceModalTab: tab,
      isMobileSidebarOpen: false,
    }),

  closeWorkspaceModal: () => set({ isWorkspaceModalOpen: false }),

  setNotificationsOpen: (open) => set({ isNotificationsOpen: open }),

  showToast: (message, tone = "success") =>
    set({
      toast: { id: Date.now(), message, tone },
    }),

  dismissToast: () => set({ toast: null }),
  };
});
