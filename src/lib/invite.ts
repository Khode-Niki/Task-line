import type { AvatarPresetId, EntityId, User, Workspace } from "@/types/schema";

export interface TeamInvitePayload {
  code: string;
  workspaceId?: EntityId;
  teamName: string;
  inviterName: string;
  inviterId?: EntityId;
  inviterAvatarPreset?: AvatarPresetId;
  memberCount: number;
}

/**
 * Generates a real clickable shareable invite URL containing workspace code,
 * workspace ID, team name, inviter name, and active member count.
 */
export function buildTeamInviteUrl(
  payload: TeamInvitePayload,
  origin?: string
): string {
  const baseOrigin =
    origin ??
    (typeof window !== "undefined" ? window.location.origin : "https://taskline.app");

  const params = new URLSearchParams();
  params.set("invite", payload.code);
  params.set("team", payload.teamName);
  params.set("from", payload.inviterName);
  if (payload.workspaceId) {
    params.set("ws", payload.workspaceId);
  }
  if (payload.memberCount > 0) {
    params.set("members", String(payload.memberCount));
  }

  return `${baseOrigin}/?${params.toString()}`;
}

/**
 * Builds an invite payload from a live Workspace + inviter User.
 */
export function createInvitePayloadFromWorkspace(
  workspace: Workspace,
  inviter: User
): TeamInvitePayload {
  const code =
    workspace.inviteCode?.toUpperCase() ||
    `TEAM-${workspace.id.slice(-4).toUpperCase()}`;

  return {
    code,
    workspaceId: workspace.id,
    teamName: workspace.name,
    inviterName: inviter.name,
    inviterId: inviter.id,
    inviterAvatarPreset: inviter.avatarPreset,
    memberCount: Math.max(workspace.members.length, 1),
  };
}

/**
 * Resolves an incoming invite from URL query params or `/join/[code]` path param,
 * enriching it with any matching local workspace or inviter avatar data.
 */
export function resolveInvitePayload(params: {
  code?: string | null;
  team?: string | null;
  from?: string | null;
  ws?: string | null;
  members?: string | null;
  workspaces: Workspace[];
  usersById: Record<EntityId, User>;
}): TeamInvitePayload | null {
  const rawCode = params.code?.trim();
  if (!rawCode) return null;

  const lowerCode = rawCode.toLowerCase();
  const matchedWorkspace =
    params.workspaces.find(
      (w) =>
        (params.ws && w.id === params.ws) ||
        w.inviteCode?.toLowerCase() === lowerCode ||
        w.id.toLowerCase() === lowerCode ||
        (params.team && w.name === params.team.trim())
    ) ?? undefined;

  const inviterName =
    params.from?.trim() ||
    matchedWorkspace?.members[0]?.name ||
    "آرش راد";

  const matchedInviter = Object.values(params.usersById).find(
    (u) => u.name.trim() === inviterName
  );

  const parsedMembers = Number(params.members);
  const memberCount =
    Number.isFinite(parsedMembers) && parsedMembers > 0
      ? parsedMembers
      : matchedWorkspace?.members.length ?? 4;

  return {
    code: rawCode,
    workspaceId: matchedWorkspace?.id ?? params.ws?.trim() ?? undefined,
    teamName: params.team?.trim() || matchedWorkspace?.name || "تیم فنی",
    inviterName,
    inviterId: matchedInviter?.id,
    inviterAvatarPreset: matchedInviter?.avatarPreset ?? "arash",
    memberCount,
  };
}
