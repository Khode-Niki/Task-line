"use client";

import { useEffect } from "react";
import { getSupabaseClient } from "@/lib/supabase/client";
import { toPersianDigits } from "@/lib/persian";
import {
  useCollaborationStore,
  useTasksStore,
  useWorkspaceStore,
} from "@/store";
import type {
  AppNotification,
  Task,
  TaskCategory,
  TaskComment,
  TaskHorizon,
  TaskPriority,
  TaskStatus,
} from "@/types/schema";

interface DbTaskRow {
  id: string;
  workspace_id: string;
  title: string;
  description: string;
  horizon: TaskHorizon;
  status: TaskStatus;
  priority: TaskPriority;
  category: TaskCategory;
  due_date: string;
  time_label: string | null;
  week_day_index: number | null;
  month_day: number | null;
  creator_id: string;
  assignee_id: string | null;
  assignee_ids?: string[] | null;
  comments_count: number;
  created_at: string;
  updated_at: string;
}

interface DbCommentRow {
  id: string;
  task_id: string;
  workspace_id: string;
  author_id: string;
  body: string;
  kind: "comment" | "activity";
  created_at: string;
}

interface DbNotificationRow {
  id: string;
  workspace_id: string;
  task_id: string | null;
  actor_id: string | null;
  type: AppNotification["type"];
  title: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

function mapDbTask(row: DbTaskRow): Task {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    title: row.title,
    description: row.description ?? "",
    horizon: row.horizon,
    status: row.status,
    priority: row.priority,
    category: row.category,
    dueDate: row.due_date,
    time: row.time_label ?? undefined,
    weekDayIndex: row.week_day_index ?? 0,
    monthDay: row.month_day ?? 11,
    creatorId: row.creator_id,
    assigneeId: row.assignee_id ?? row.assignee_ids?.[0],
    assigneeIds:
      row.assignee_ids && row.assignee_ids.length > 0
        ? row.assignee_ids
        : row.assignee_id
          ? [row.assignee_id]
          : [],
    commentsCount: row.comments_count ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function formatTimeLabel(iso: string): string {
  try {
    return toPersianDigits(
      new Intl.DateTimeFormat("fa-IR", {
        hour: "2-digit",
        minute: "2-digit",
      }).format(new Date(iso))
    );
  } catch {
    return "هم‌اکنون";
  }
}

function mapDbComment(row: DbCommentRow): TaskComment {
  return {
    id: row.id,
    taskId: row.task_id,
    workspaceId: row.workspace_id,
    authorId: row.author_id,
    body: row.body,
    kind: row.kind,
    timeLabel: formatTimeLabel(row.created_at),
    createdAt: row.created_at,
  };
}

function mapDbNotification(row: DbNotificationRow): AppNotification {
  return {
    id: row.id,
    workspaceId: row.workspace_id,
    taskId: row.task_id ?? undefined,
    actorId: row.actor_id ?? "usr_arash",
    type: row.type,
    title: row.title,
    message: row.message,
    isRead: row.is_read,
    timeLabel: formatTimeLabel(row.created_at),
    createdAt: row.created_at,
  };
}

/**
 * Subscribes to Supabase Realtime PostgreSQL channels (`tasks`, `task_comments`,
 * `notifications`) for the active workspace whenever Supabase env vars are set.
 * Falls back transparently to local persisted mode when credentials are omitted.
 */
export function useSupabaseRealtime(): void {
  const activeWorkspaceId = useWorkspaceStore((s) => s.activeWorkspaceId);
  const setConnectionState = useWorkspaceStore((s) => s.setConnectionState);

  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      setConnectionState("local");
      return;
    }

    setConnectionState("connecting");

    const channel = supabase
      .channel(`workspace-live:${activeWorkspaceId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "tasks",
          filter: `workspace_id=eq.${activeWorkspaceId}`,
        },
        (payload) => {
          if (payload.eventType === "DELETE" && payload.old?.id) {
            useTasksStore.getState().removeRemoteTask(String(payload.old.id));
            return;
          }
          if (payload.new && "id" in payload.new) {
            useTasksStore
              .getState()
              .upsertRemoteTask(mapDbTask(payload.new as DbTaskRow));
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "task_comments",
          filter: `workspace_id=eq.${activeWorkspaceId}`,
        },
        (payload) => {
          if (payload.new && "id" in payload.new) {
            const mapped = mapDbComment(payload.new as DbCommentRow);
            useCollaborationStore.getState().upsertRemoteComment(mapped);
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
        },
        (payload) => {
          if (payload.new && "id" in payload.new) {
            const mapped = mapDbNotification(payload.new as DbNotificationRow);
            useCollaborationStore.getState().upsertRemoteNotification(mapped);
          }
        }
      )
      .subscribe((status) => {
        if (status === "SUBSCRIBED") {
          setConnectionState("live");
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
          setConnectionState("local");
        }
      });

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [activeWorkspaceId, setConnectionState]);
}
