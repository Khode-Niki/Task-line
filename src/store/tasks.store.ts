"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  buildSeedTasks,
  CATEGORY_CATALOG,
  STATUS_LABELS,
} from "@/data/seed";
import {
  formatJalaliKey,
  getJalaliMonthLength,
  getPersianWeekdayIndex,
  getTodayJalali,
  parseJalaliKey,
} from "@/lib/jalali";
import { playCompletionChime } from "@/lib/sound";
import {
  syncTaskDelete,
  syncTaskInsert,
  syncTaskUpdate,
} from "@/lib/supabase/sync";
import type {
  CategoryColorToken,
  CategoryMeta,
  CreateTaskInput,
  EntityId,
  Task,
  TaskCategory,
  TaskHorizon,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput,
} from "@/types/schema";
import { useCollaborationStore } from "./collaboration.store";
import { useSettingsStore } from "./settings.store";
import { clientLocalStorage } from "./storage";
import { useWorkspaceStore } from "./workspace.store";

interface TasksState {
  tasks: Task[];
  categories: CategoryMeta[];
  selectedCategory: TaskCategory | null;

  createTask: (
    input: CreateTaskInput,
    workspaceId: EntityId,
    actorUserId: EntityId
  ) => Task;
  updateTask: (taskId: EntityId, updates: UpdateTaskInput) => void;
  deleteTask: (taskId: EntityId) => void;
  toggleTaskDone: (taskId: EntityId) => void;
  setTaskStatus: (taskId: EntityId, status: TaskStatus) => void;
  assignTask: (taskId: EntityId, assigneeId: EntityId) => void;
  toggleTaskAssignee: (taskId: EntityId, userId: EntityId) => void;
  incrementCommentsCount: (taskId: EntityId) => void;
  upsertRemoteTask: (task: Task) => void;
  removeRemoteTask: (taskId: EntityId) => void;
  setSelectedCategory: (category: TaskCategory | null) => void;

  // Custom Category CRUD
  addCategory: (name: string, colorToken: CategoryColorToken) => CategoryMeta | null;
  updateCategory: (
    id: EntityId,
    name: string,
    colorToken: CategoryColorToken
  ) => void;
  deleteCategory: (id: EntityId) => void;

  // Backup / Danger Zone
  clearCompletedTasks: (workspaceId: EntityId) => number;
  importTasksData: (tasks: Task[], categories?: CategoryMeta[]) => void;
  resetToSeed: () => void;
}

function generateTaskId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `tsk_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `tsk_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export const useTasksStore = create<TasksState>()(
  persist(
    (set, get) => ({
      tasks: buildSeedTasks(),
      categories: [...CATEGORY_CATALOG],
      selectedCategory: null,

      createTask: (input, workspaceId, actorUserId) => {
        const now = new Date().toISOString();
        const today = getTodayJalali();
        const resolvedDueDate = input.dueDate?.trim() || formatJalaliKey(today);
        const parsedDate = parseJalaliKey(resolvedDueDate) ?? today;

        const assigneeIds =
          input.assigneeIds !== undefined
            ? Array.from(new Set(input.assigneeIds))
            : input.assigneeId
              ? [input.assigneeId]
              : [actorUserId];
        const primaryAssigneeId = assigneeIds[0];

        const newTask: Task = {
          id: generateTaskId(),
          workspaceId,
          title: input.title.trim(),
          description: input.description?.trim() ?? "",
          horizon: input.horizon,
          status: input.status ?? "todo",
          priority: input.priority,
          category: input.category,
          dueDate: resolvedDueDate,
          time: input.time?.trim() || undefined,
          creatorId: actorUserId,
          assigneeId: primaryAssigneeId,
          assigneeIds,
          commentsCount: 0,
          weekDayIndex:
            input.weekDayIndex ?? getPersianWeekdayIndex(parsedDate),
          monthDay: input.monthDay ?? parsedDate.jd,
          createdAt: now,
          updatedAt: now,
        };

        set((state) => ({
          tasks: [newTask, ...state.tasks],
        }));

        void syncTaskInsert(newTask);

        // Emit team notification when assigned in a team workspace
        const wsState = useWorkspaceStore.getState();
        const ws = wsState.workspaces.find((w) => w.id === workspaceId);
        const assigneeNames = assigneeIds
          .map((id) => wsState.getUserById(id)?.name)
          .filter(Boolean)
          .join("، ");
        const allowAssignAlerts =
          useSettingsStore.getState().notifications.taskAssignedAlerts;
        if (ws?.type === "team" && assigneeNames && allowAssignAlerts) {
          useCollaborationStore.getState().pushNotification({
            workspaceId,
            taskId: newTask.id,
            actorId: actorUserId,
            type: "assigned",
            title: `وظیفه جدید در «${ws.name}»`,
            message: `«${newTask.title}» به ${assigneeNames} محول شد.`,
          });
        }

        return newTask;
      },

      updateTask: (taskId, updates) => {
        const prev = get().tasks.find((t) => t.id === taskId);
        if (!prev) return;

        const prevAssigneeIds = getTaskAssigneeIds(prev);
        const nextAssigneeIds =
          updates.assigneeIds !== undefined
            ? Array.from(new Set(updates.assigneeIds))
            : updates.assigneeId !== undefined
              ? updates.assigneeId
                ? [updates.assigneeId]
                : []
              : prevAssigneeIds;

        const parsedUpdatedDate = updates.dueDate
          ? parseJalaliKey(updates.dueDate)
          : null;

        const normalizedUpdates: Partial<Task> = {
          ...updates,
          ...(parsedUpdatedDate
            ? {
                weekDayIndex:
                  updates.weekDayIndex ??
                  getPersianWeekdayIndex(parsedUpdatedDate),
                monthDay: updates.monthDay ?? parsedUpdatedDate.jd,
              }
            : {}),
          assigneeIds: nextAssigneeIds,
          assigneeId: nextAssigneeIds[0],
          title:
            updates.title !== undefined ? updates.title.trim() : prev.title,
          description:
            updates.description !== undefined
              ? updates.description.trim()
              : prev.description,
          time:
            updates.time !== undefined
              ? updates.time.trim() || undefined
              : prev.time,
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId ? { ...task, ...normalizedUpdates } : task
          ),
        }));

        void syncTaskUpdate(taskId, normalizedUpdates);

        const actorId = useWorkspaceStore.getState().currentUserId;
        const collab = useCollaborationStore.getState();

        if (updates.status && updates.status !== prev.status) {
          collab.addComment({
            taskId,
            workspaceId: prev.workspaceId,
            authorId: actorId,
            kind: "activity",
            body: `وضعیت به «${STATUS_LABELS[updates.status]}» تغییر یافت`,
          });
          set((state) => ({
            tasks: state.tasks.map((t) =>
              t.id === taskId
                ? { ...t, commentsCount: t.commentsCount + 1 }
                : t
            ),
          }));
          collab.pushNotification({
            workspaceId: prev.workspaceId,
            taskId,
            actorId,
            type: "status_changed",
            title: `تغییر وضعیت به «${STATUS_LABELS[updates.status]}»`,
            message: `وضعیت کار «${normalizedUpdates.title}» به‌روزرسانی شد.`,
          });
        }

        const assigneesChanged =
          nextAssigneeIds.length !== prevAssigneeIds.length ||
          nextAssigneeIds.some((id) => !prevAssigneeIds.includes(id));

        if (assigneesChanged) {
          const wsState = useWorkspaceStore.getState();
          const names = nextAssigneeIds
            .map((id) => wsState.getUserById(id)?.name)
            .filter(Boolean)
            .join("، ");
          collab.addComment({
            taskId,
            workspaceId: prev.workspaceId,
            authorId: actorId,
            kind: "activity",
            body: names
              ? `مسئولین انجام به ${names} به‌روزرسانی شد`
              : "مسئول انجام این کار حذف شد",
          });
          set((state) => ({
            tasks: state.tasks.map((t) =>
              t.id === taskId
                ? { ...t, commentsCount: t.commentsCount + 1 }
                : t
            ),
          }));

          if (
            names &&
            useSettingsStore.getState().notifications.taskAssignedAlerts
          ) {
            collab.pushNotification({
              workspaceId: prev.workspaceId,
              taskId,
              actorId,
              type: "assigned",
              title: "تغییر مسئولین انجام",
              message: `«${normalizedUpdates.title}» به ${names} واگذار شد.`,
            });
          }
        }
      },

      deleteTask: (taskId) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== taskId),
        }));
        useCollaborationStore.getState().deleteCommentsForTask(taskId);
        void syncTaskDelete(taskId);
      },

      toggleTaskDone: (taskId) => {
        const task = get().tasks.find((t) => t.id === taskId);
        if (!task) return;
        const nextStatus: TaskStatus = task.status === "done" ? "todo" : "done";
        get().setTaskStatus(taskId, nextStatus);
      },

      setTaskStatus: (taskId, status) => {
        const prev = get().tasks.find((t) => t.id === taskId);
        if (!prev || prev.status === status) return;

        const now = new Date().toISOString();
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === taskId ? { ...task, status, updatedAt: now } : task
          ),
        }));

        if (status === "done" && useSettingsStore.getState().notifications.completionSound) {
          playCompletionChime();
        }

        void syncTaskUpdate(taskId, { status });

        const wsState = useWorkspaceStore.getState();
        const actorId = wsState.currentUserId;
        const collab = useCollaborationStore.getState();

        collab.addComment({
          taskId,
          workspaceId: prev.workspaceId,
          authorId: actorId,
          kind: "activity",
          body: `وضعیت به «${STATUS_LABELS[status]}» تغییر یافت`,
        });

        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, commentsCount: t.commentsCount + 1 } : t
          ),
        }));

        const ws = wsState.workspaces.find((w) => w.id === prev.workspaceId);
        if (ws?.type === "team" || status === "review") {
          collab.pushNotification({
            workspaceId: prev.workspaceId,
            taskId,
            actorId,
            type: "status_changed",
            title: `تغییر وضعیت به «${STATUS_LABELS[status]}»`,
            message: `«${prev.title}» در ${ws?.name ?? "فضای کاری"} به‌روزرسانی شد.`,
          });
        }
      },

      assignTask: (taskId, assigneeId) => {
        get().updateTask(taskId, { assigneeIds: [assigneeId] });
      },

      toggleTaskAssignee: (taskId, userId) => {
        const task = get().tasks.find((t) => t.id === taskId);
        if (!task) return;
        const current = getTaskAssigneeIds(task);
        const next = current.includes(userId)
          ? current.filter((id) => id !== userId)
          : [...current, userId];
        get().updateTask(taskId, { assigneeIds: next });
      },

      incrementCommentsCount: (taskId) =>
        set((state) => ({
          tasks: state.tasks.map((t) =>
            t.id === taskId ? { ...t, commentsCount: t.commentsCount + 1 } : t
          ),
        })),

      upsertRemoteTask: (remoteTask) =>
        set((state) => {
          const exists = state.tasks.some((t) => t.id === remoteTask.id);
          return {
            tasks: exists
              ? state.tasks.map((t) =>
                  t.id === remoteTask.id ? remoteTask : t
                )
              : [remoteTask, ...state.tasks],
          };
        }),

      removeRemoteTask: (taskId) =>
        set((state) => ({
          tasks: state.tasks.filter((t) => t.id !== taskId),
        })),

      setSelectedCategory: (category) =>
        set((state) => ({
          selectedCategory:
            state.selectedCategory === category ? null : category,
        })),

      addCategory: (name, colorToken) => {
        const cleanName = name.trim();
        if (!cleanName) return null;
        const exists = get().categories.some(
          (c) => c.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (exists) return null;

        const created: CategoryMeta = {
          id: `cat_${Date.now().toString(36)}`,
          name: cleanName,
          colorToken,
        };
        set((state) => ({ categories: [...state.categories, created] }));
        return created;
      },

      updateCategory: (id, name, colorToken) => {
        const cleanName = name.trim();
        if (!cleanName) return;
        const prev = get().categories.find((c) => c.id === id);
        if (!prev) return;

        set((state) => ({
          categories: state.categories.map((c) =>
            c.id === id ? { ...c, name: cleanName, colorToken } : c
          ),
          tasks:
            prev.name !== cleanName
              ? state.tasks.map((t) =>
                  t.category === prev.name ? { ...t, category: cleanName } : t
                )
              : state.tasks,
          selectedCategory:
            state.selectedCategory === prev.name
              ? cleanName
              : state.selectedCategory,
        }));
      },

      deleteCategory: (id) =>
        set((state) => {
          if (state.categories.length <= 1) return state;
          const target = state.categories.find((c) => c.id === id);
          if (!target) return state;
          const remaining = state.categories.filter((c) => c.id !== id);
          const fallbackName = remaining[0].name;

          return {
            categories: remaining,
            tasks: state.tasks.map((t) =>
              t.category === target.name ? { ...t, category: fallbackName } : t
            ),
            selectedCategory:
              state.selectedCategory === target.name
                ? null
                : state.selectedCategory,
          };
        }),

      clearCompletedTasks: (workspaceId) => {
        const toRemove = get().tasks.filter(
          (t) => t.workspaceId === workspaceId && t.status === "done"
        );
        set((state) => ({
          tasks: state.tasks.filter(
            (t) => !(t.workspaceId === workspaceId && t.status === "done")
          ),
        }));
        for (const t of toRemove) {
          useCollaborationStore.getState().deleteCommentsForTask(t.id);
          void syncTaskDelete(t.id);
        }
        return toRemove.length;
      },

      importTasksData: (incomingTasks, incomingCategories) =>
        set((state) => ({
          tasks: incomingTasks,
          categories:
            incomingCategories && incomingCategories.length > 0
              ? incomingCategories
              : state.categories,
          selectedCategory: null,
        })),

      resetToSeed: () =>
        set({
          tasks: buildSeedTasks(),
          categories: [...CATEGORY_CATALOG],
          selectedCategory: null,
        }),
    }),
    {
      name: "taskline-tasks-v4",
      storage: clientLocalStorage,
      skipHydration: true,
      partialize: (state) => ({
        tasks: state.tasks,
        categories: state.categories,
      }),
    }
  )
);

/* -------------------------------------------------------------------------- */
/* Relational & Analytics Selectors                                           */
/* -------------------------------------------------------------------------- */

export function getTaskAssigneeIds(task: Task): EntityId[] {
  if (Array.isArray(task.assigneeIds)) return task.assigneeIds;
  return task.assigneeId ? [task.assigneeId] : [];
}

export interface TaskFilterOptions {
  workspaceId: EntityId;
  horizon?: TaskHorizon;
  category?: TaskCategory | null;
  searchQuery?: string;
}

export function selectFilteredTasks(
  tasks: Task[],
  { workspaceId, horizon, category, searchQuery }: TaskFilterOptions
): Task[] {
  const query = searchQuery?.trim().toLowerCase() ?? "";

  return tasks.filter((task) => {
    if (task.workspaceId !== workspaceId) return false;
    if (horizon && task.horizon !== horizon) return false;
    if (category && task.category !== category) return false;
    if (query.length > 0) {
      const haystack =
        `${task.title} ${task.description} ${task.category} ${task.time ?? ""}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function selectRemainingTasksCount(
  tasks: Task[],
  workspaceId: EntityId
): number {
  return tasks.filter(
    (task) => task.workspaceId === workspaceId && task.status !== "done"
  ).length;
}

export function selectHorizonCompletionPercent(
  tasks: Task[],
  workspaceId: EntityId,
  horizon: TaskHorizon
): { percent: number; done: number; total: number } {
  const scoped = tasks.filter(
    (task) => task.workspaceId === workspaceId && task.horizon === horizon
  );
  const total = scoped.length;
  const done = scoped.filter((t) => t.status === "done").length;
  const percent = total === 0 ? 0 : Math.round((done / total) * 100);
  return { percent, done, total };
}

const STATUS_WEIGHT: Record<TaskStatus, number> = {
  todo: 0,
  in_progress: 0.5,
  review: 0.75,
  done: 1,
};

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  low: 1,
  medium: 1.2,
  high: 1.5,
};

export function selectEfficiencyScore(
  tasks: Task[],
  workspaceId: EntityId
): number {
  const scoped = tasks.filter((t) => t.workspaceId === workspaceId);
  if (scoped.length === 0) return 0;

  let earned = 0;
  let possible = 0;

  for (const task of scoped) {
    const pWeight = PRIORITY_WEIGHT[task.priority];
    possible += pWeight;
    earned += pWeight * STATUS_WEIGHT[task.status];
  }

  return possible === 0 ? 0 : Math.round((earned / possible) * 100);
}

export function extractPersianMonthNumber(dueDate: string): number {
  const parsed = parseJalaliKey(dueDate);
  if (parsed) return parsed.jm;
  return getTodayJalali().jm;
}

/**
 * Extracts Persian day-of-month (1..31) from dueDate ("۱۴۰۵/۰۹/۲۶" -> 26).
 */
export function extractPersianDayNumber(
  dueDate: string,
  fallbackDay?: number
): number {
  const parsed = parseJalaliKey(dueDate);
  if (parsed) return parsed.jd;
  return fallbackDay ?? getTodayJalali().jd;
}

export function formatMonthDueDate(
  jy: number,
  jm: number,
  day: number
): string {
  const maxDay = getJalaliMonthLength(jy, jm);
  const clampedDay = Math.max(1, Math.min(maxDay, day));
  return formatJalaliKey({ jy, jm, jd: clampedDay });
}
