"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_COMMENTS, SEED_NOTIFICATIONS } from "@/data/seed";
import { toPersianDigits } from "@/lib/persian";
import { syncCommentInsert } from "@/lib/supabase/sync";
import type {
  AppNotification,
  CommentKind,
  EntityId,
  NotificationType,
  TaskComment,
} from "@/types/schema";
import { clientLocalStorage } from "./storage";

function generateId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function getCurrentPersianTimeLabel(): string {
  try {
    const formatted = new Intl.DateTimeFormat("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
    return toPersianDigits(formatted);
  } catch {
    return "هم‌اکنون";
  }
}

interface CollaborationState {
  comments: TaskComment[];
  notifications: AppNotification[];

  addComment: (params: {
    taskId: EntityId;
    workspaceId: EntityId;
    authorId: EntityId;
    body: string;
    kind?: CommentKind;
  }) => TaskComment;
  upsertRemoteComment: (comment: TaskComment) => void;
  deleteCommentsForTask: (taskId: EntityId) => void;

  pushNotification: (params: {
    workspaceId: EntityId;
    taskId?: EntityId;
    actorId: EntityId;
    type: NotificationType;
    title: string;
    message: string;
  }) => AppNotification;
  upsertRemoteNotification: (notification: AppNotification) => void;
  markNotificationRead: (notificationId: EntityId) => void;
  markAllNotificationsRead: () => void;
  importCollaborationData: (
    comments: TaskComment[],
    notifications: AppNotification[]
  ) => void;
  resetCollaboration: () => void;
}

export const useCollaborationStore = create<CollaborationState>()(
  persist(
    (set) => ({
      comments: SEED_COMMENTS,
      notifications: SEED_NOTIFICATIONS,

      addComment: ({ taskId, workspaceId, authorId, body, kind = "comment" }) => {
        const comment: TaskComment = {
          id: generateId("cmt"),
          taskId,
          workspaceId,
          authorId,
          body: body.trim(),
          kind,
          timeLabel: getCurrentPersianTimeLabel(),
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          comments: [...state.comments, comment],
        }));

        void syncCommentInsert(comment);
        return comment;
      },

      upsertRemoteComment: (comment) =>
        set((state) => {
          if (state.comments.some((c) => c.id === comment.id)) return state;
          return { comments: [...state.comments, comment] };
        }),

      deleteCommentsForTask: (taskId) =>
        set((state) => ({
          comments: state.comments.filter((c) => c.taskId !== taskId),
        })),

      pushNotification: ({
        workspaceId,
        taskId,
        actorId,
        type,
        title,
        message,
      }) => {
        const notification: AppNotification = {
          id: generateId("ntf"),
          workspaceId,
          taskId,
          actorId,
          type,
          title,
          message,
          isRead: false,
          timeLabel: "هم‌اکنون",
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          notifications: [notification, ...state.notifications].slice(0, 30),
        }));

        return notification;
      },

      upsertRemoteNotification: (notification) =>
        set((state) => {
          if (state.notifications.some((n) => n.id === notification.id)) {
            return state;
          }
          return {
            notifications: [notification, ...state.notifications].slice(0, 30),
          };
        }),

      markNotificationRead: (notificationId) =>
        set((state) => ({
          notifications: state.notifications.map((n) =>
            n.id === notificationId ? { ...n, isRead: true } : n
          ),
        })),

      markAllNotificationsRead: () =>
        set((state) => ({
          notifications: state.notifications.map((n) => ({
            ...n,
            isRead: true,
          })),
        })),

      importCollaborationData: (comments, notifications) =>
        set({ comments, notifications }),

      resetCollaboration: () =>
        set({
          comments: SEED_COMMENTS,
          notifications: SEED_NOTIFICATIONS,
        }),
    }),
    {
      name: "taskline-collab-v2",
      storage: clientLocalStorage,
      skipHydration: true,
    }
  )
);

export function selectTaskComments(
  comments: TaskComment[],
  taskId: EntityId
): TaskComment[] {
  return comments.filter((c) => c.taskId === taskId);
}

export function selectUnreadNotificationsCount(
  notifications: AppNotification[]
): number {
  return notifications.filter((n) => !n.isRead).length;
}
