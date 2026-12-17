"use client";

import { getSupabaseClient } from "./client";
import type { Task, TaskComment, UserRole, Workspace } from "@/types/schema";

/**
 * Write-through Supabase PostgreSQL helpers.
 * All calls are safe no-ops when running in local persisted mode and execute
 * automatically against Supabase when credentials + auth session are active.
 */

export async function syncTaskInsert(task: Task): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase.from("tasks").insert({
    id: task.id,
    workspace_id: task.workspaceId,
    title: task.title,
    description: task.description,
    horizon: task.horizon,
    status: task.status,
    priority: task.priority,
    category: task.category,
    due_date: task.dueDate,
    time_label: task.time ?? null,
    week_day_index: task.weekDayIndex ?? null,
    month_day: task.monthDay ?? null,
    creator_id: task.creatorId,
    assignee_id: task.assigneeId ?? null,
    assignee_ids: task.assigneeIds,
  });
}

export async function syncTaskUpdate(
  taskId: string,
  updates: Partial<Task>
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const payload: Record<string, unknown> = {};
  if (updates.title !== undefined) payload.title = updates.title;
  if (updates.description !== undefined)
    payload.description = updates.description;
  if (updates.horizon !== undefined) payload.horizon = updates.horizon;
  if (updates.status !== undefined) payload.status = updates.status;
  if (updates.priority !== undefined) payload.priority = updates.priority;
  if (updates.category !== undefined) payload.category = updates.category;
  if (updates.dueDate !== undefined) payload.due_date = updates.dueDate;
  if (updates.time !== undefined) payload.time_label = updates.time ?? null;
  if (updates.assigneeId !== undefined)
    payload.assignee_id = updates.assigneeId ?? null;
  if (updates.assigneeIds !== undefined)
    payload.assignee_ids = updates.assigneeIds;
  if (updates.weekDayIndex !== undefined)
    payload.week_day_index = updates.weekDayIndex;
  if (updates.monthDay !== undefined) payload.month_day = updates.monthDay;

  if (Object.keys(payload).length > 0) {
    await supabase.from("tasks").update(payload).eq("id", taskId);
  }
}

export async function syncTaskDelete(taskId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase.from("tasks").delete().eq("id", taskId);
}

export async function syncCommentInsert(comment: TaskComment): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase.from("task_comments").insert({
    id: comment.id,
    task_id: comment.taskId,
    workspace_id: comment.workspaceId,
    author_id: comment.authorId,
    body: comment.body,
    kind: comment.kind,
  });
}

export async function syncWorkspaceCreate(
  workspace: Workspace,
  ownerId: string
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase.from("workspaces").insert({
    id: workspace.id,
    name: workspace.name,
    type: workspace.type,
    owner_id: ownerId,
    invite_code: workspace.inviteCode,
    accent_color: workspace.accentColor ?? "purple",
  });

  if (!error) {
    await supabase.from("workspace_members").insert({
      workspace_id: workspace.id,
      user_id: ownerId,
      role: "owner",
    });
  }
}

export async function syncWorkspaceInvite(params: {
  workspaceId: string;
  email: string;
  role: UserRole;
  invitedBy: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  await supabase.from("workspace_invitations").insert({
    workspace_id: params.workspaceId,
    email: params.email,
    role: params.role,
    invited_by: params.invitedBy,
  });
}
