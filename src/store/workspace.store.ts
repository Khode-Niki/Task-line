"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  SEED_CURRENT_USER,
  SEED_USERS,
  SEED_WORKSPACES,
} from "@/data/seed";
import {
  syncWorkspaceCreate,
  syncWorkspaceInvite,
} from "@/lib/supabase/sync";
import type {
  AvatarColorToken,
  AvatarPresetId,
  EntityId,
  SupabaseConnectionState,
  User,
  UserRole,
  Workspace,
  WorkspaceInvitation,
} from "@/types/schema";
import type { TeamInvitePayload } from "@/lib/invite";
import { clientLocalStorage } from "./storage";

const AVATAR_COLORS: AvatarColorToken[] = [
  "sky",
  "rose",
  "emerald",
  "amber",
  "indigo",
];

const DEFAULT_CHARACTER_POOL: AvatarPresetId[] = [
  "parsa",
  "negin",
  "kaveh",
  "nazanin",
  "mahan",
  "taraneh",
  "elham",
  "amir",
  "sara",
  "farhad",
  "maryam",
  "arash",
];

const WORKSPACE_ACCENTS: NonNullable<Workspace["accentColor"]>[] = [
  "purple",
  "cyan",
  "pink",
  "emerald",
];

function createShortId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function deriveInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`;
  }
  return (parts[0] ?? "ک").slice(0, 2);
}

interface WorkspaceState {
  currentUserId: EntityId;
  usersById: Record<EntityId, User>;
  workspaces: Workspace[];
  invitations: WorkspaceInvitation[];
  activeWorkspaceId: EntityId;
  connectionState: SupabaseConnectionState;

  setActiveWorkspace: (workspaceId: EntityId) => void;
  setCurrentUserId: (userId: EntityId) => void;
  registerNewUser: (params: {
    name: string;
    email: string;
    roleTitle?: string;
    avatarPreset?: AvatarPresetId;
    avatar?: string;
  }) => User;
  joinWorkspaceByInvite: (user: User, invite: TeamInvitePayload) => Workspace;
  setConnectionState: (state: SupabaseConnectionState) => void;
  updateCurrentUserProfile: (
    updates: Partial<
      Pick<
        User,
        | "name"
        | "email"
        | "roleTitle"
        | "planLabel"
        | "avatar"
        | "avatarPreset"
        | "avatarColor"
      >
    >
  ) => void;
  updateWorkspaceName: (workspaceId: EntityId, name: string) => void;
  updateMemberRole: (
    workspaceId: EntityId,
    userId: EntityId,
    role: UserRole
  ) => void;
  updateMemberAvatar: (
    userId: EntityId,
    avatarPreset: AvatarPresetId
  ) => void;
  removeMemberFromWorkspace: (workspaceId: EntityId, userId: EntityId) => void;
  createTeamWorkspace: (name: string) => Workspace;
  inviteMemberToWorkspace: (params: {
    workspaceId: EntityId;
    email: string;
    name?: string;
    role: UserRole;
    avatarPreset?: AvatarPresetId;
  }) => { member: User; invitation: WorkspaceInvitation };
  importWorkspaceData: (data: {
    usersById?: Record<EntityId, User>;
    workspaces?: Workspace[];
    activeWorkspaceId?: EntityId;
  }) => void;
  resetWorkspaces: () => void;
  getActiveWorkspace: () => Workspace;
  getCurrentUser: () => User;
  getUserById: (userId: EntityId) => User | undefined;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      currentUserId: SEED_CURRENT_USER.id,
      usersById: SEED_USERS,
      workspaces: SEED_WORKSPACES,
      invitations: [],
      activeWorkspaceId: SEED_WORKSPACES[0].id,
      connectionState: "local",

      setActiveWorkspace: (workspaceId) => {
        const exists = get().workspaces.some((w) => w.id === workspaceId);
        if (exists) {
          set({ activeWorkspaceId: workspaceId });
        }
      },

      setCurrentUserId: (userId) => {
        if (get().usersById[userId]) {
          set({ currentUserId: userId });
        }
      },

      registerNewUser: ({ name, email, roleTitle, avatarPreset, avatar }) => {
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const existing = Object.values(get().usersById).find(
          (u) => u.email?.toLowerCase() === cleanEmail
        );

        if (existing) {
          const updated: User = {
            ...existing,
            name: cleanName || existing.name,
            roleTitle: roleTitle?.trim() || existing.roleTitle || "عضو تیم",
            planLabel: roleTitle?.trim() || existing.planLabel || "کاربر ویژه",
            avatarPreset: avatarPreset ?? existing.avatarPreset ?? "arash",
            avatar: avatar ?? existing.avatar,
            initials: deriveInitials(cleanName || existing.name),
            presence: "online",
          };
          set((state) => ({
            currentUserId: updated.id,
            usersById: { ...state.usersById, [updated.id]: updated },
          }));
          return updated;
        }

        const newUser: User = {
          id: createShortId("usr"),
          name: cleanName,
          email: cleanEmail,
          role: "owner",
          roleTitle: roleTitle?.trim() || "کاربر تسک‌لاین",
          planLabel: roleTitle?.trim() || "کاربر ویژه",
          avatarPreset: avatarPreset ?? "arash",
          avatar,
          avatarColor:
            AVATAR_COLORS[
              Object.keys(get().usersById).length % AVATAR_COLORS.length
            ],
          initials: deriveInitials(cleanName),
          presence: "online",
        };

        set((state) => ({
          currentUserId: newUser.id,
          usersById: {
            ...state.usersById,
            [newUser.id]: newUser,
          },
          workspaces: state.workspaces.map((ws) =>
            ws.type === "personal" && ws.id === "ws_personal_arash"
              ? {
                  ...ws,
                  members: ws.members.some((m) => m.id === newUser.id)
                    ? ws.members
                    : [...ws.members, newUser],
                }
              : ws
          ),
        }));

        return newUser;
      },

      joinWorkspaceByInvite: (user, invite) => {
        const state = get();
        const lowerCode = invite.code.toLowerCase();
        const matched = state.workspaces.find(
          (w) =>
            (invite.workspaceId && w.id === invite.workspaceId) ||
            w.inviteCode?.toLowerCase() === lowerCode ||
            w.name === invite.teamName
        );

        if (matched) {
          const memberRecord: User = { ...user, role: "member", presence: "online" };
          const alreadyMember = matched.members.some((m) => m.id === user.id);
          const nextWorkspace: Workspace = alreadyMember
            ? matched
            : { ...matched, members: [...matched.members, memberRecord] };

          set((prev) => ({
            currentUserId: user.id,
            usersById: { ...prev.usersById, [user.id]: user },
            workspaces: prev.workspaces.map((w) =>
              w.id === matched.id ? nextWorkspace : w
            ),
            activeWorkspaceId: nextWorkspace.id,
          }));
          return nextWorkspace;
        }

        // External invite link for a new team name: create the team workspace seamlessly
        const inviterUser =
          (invite.inviterId && state.usersById[invite.inviterId]) ||
          Object.values(state.usersById).find(
            (u) => u.name === invite.inviterName
          ) ||
          SEED_CURRENT_USER;

        const createdTeam: Workspace = {
          id: invite.workspaceId || createShortId("ws_team"),
          name: invite.teamName || "تیم دعوت‌شده",
          type: "team",
          inviteCode: invite.code,
          accentColor:
            WORKSPACE_ACCENTS[state.workspaces.length % WORKSPACE_ACCENTS.length],
          members: [
            { ...inviterUser, role: "owner" },
            ...(inviterUser.id !== user.id
              ? [{ ...user, role: "member" as const, presence: "online" as const }]
              : []),
          ],
          createdAt: new Date().toISOString(),
        };

        set((prev) => ({
          currentUserId: user.id,
          usersById: { ...prev.usersById, [user.id]: user },
          workspaces: [...prev.workspaces, createdTeam],
          activeWorkspaceId: createdTeam.id,
        }));

        return createdTeam;
      },

      setConnectionState: (connectionState) => set({ connectionState }),

      updateCurrentUserProfile: (updates) =>
        set((state) => {
          const current = state.usersById[state.currentUserId];
          if (!current) return state;

          const nextName =
            updates.name !== undefined && updates.name.trim()
              ? updates.name.trim()
              : current.name;

          const updatedUser: User = {
            ...current,
            ...updates,
            name: nextName,
            initials: deriveInitials(nextName),
          };

          return {
            usersById: {
              ...state.usersById,
              [updatedUser.id]: updatedUser,
            },
            workspaces: state.workspaces.map((ws) => ({
              ...ws,
              members: ws.members.map((m) =>
                m.id === updatedUser.id ? { ...updatedUser, role: m.role } : m
              ),
            })),
          };
        }),

      updateWorkspaceName: (workspaceId, name) =>
        set((state) => ({
          workspaces: state.workspaces.map((ws) =>
            ws.id === workspaceId && name.trim()
              ? { ...ws, name: name.trim() }
              : ws
          ),
        })),

      updateMemberRole: (workspaceId, userId, role) =>
        set((state) => ({
          workspaces: state.workspaces.map((ws) =>
            ws.id === workspaceId
              ? {
                  ...ws,
                  members: ws.members.map((m) =>
                    m.id === userId ? { ...m, role } : m
                  ),
                }
              : ws
          ),
        })),

      updateMemberAvatar: (userId, avatarPreset) =>
        set((state) => {
          const target = state.usersById[userId];
          if (!target) return state;
          const updatedUser: User = {
            ...target,
            avatarPreset,
            avatar: undefined,
          };
          return {
            usersById: {
              ...state.usersById,
              [userId]: updatedUser,
            },
            workspaces: state.workspaces.map((ws) => ({
              ...ws,
              members: ws.members.map((m) =>
                m.id === userId ? { ...updatedUser, role: m.role } : m
              ),
            })),
          };
        }),

      removeMemberFromWorkspace: (workspaceId, userId) =>
        set((state) => {
          if (userId === state.currentUserId) return state;
          return {
            workspaces: state.workspaces.map((ws) =>
              ws.id === workspaceId
                ? { ...ws, members: ws.members.filter((m) => m.id !== userId) }
                : ws
            ),
          };
        }),

      importWorkspaceData: (data) =>
        set((state) => ({
          usersById: data.usersById ?? state.usersById,
          workspaces:
            data.workspaces && data.workspaces.length > 0
              ? data.workspaces
              : state.workspaces,
          activeWorkspaceId:
            data.activeWorkspaceId ??
            data.workspaces?.[0]?.id ??
            state.activeWorkspaceId,
        })),

      resetWorkspaces: () =>
        set({
          currentUserId: SEED_CURRENT_USER.id,
          usersById: SEED_USERS,
          workspaces: SEED_WORKSPACES,
          invitations: [],
          activeWorkspaceId: SEED_WORKSPACES[0].id,
        }),

      createTeamWorkspace: (name) => {
        const currentUser = get().getCurrentUser();
        const inviteCode = `${name.trim().slice(0, 4)}-${Math.random().toString(36).slice(2, 7)}`;
        const newWorkspace: Workspace = {
          id: createShortId("ws_team"),
          name: name.trim(),
          type: "team",
          members: [{ ...currentUser, role: "owner" }],
          inviteCode,
          accentColor:
            WORKSPACE_ACCENTS[get().workspaces.length % WORKSPACE_ACCENTS.length],
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          workspaces: [...state.workspaces, newWorkspace],
          activeWorkspaceId: newWorkspace.id,
        }));

        void syncWorkspaceCreate(newWorkspace, currentUser.id);
        return newWorkspace;
      },

      inviteMemberToWorkspace: ({
        workspaceId,
        email,
        name,
        role,
        avatarPreset,
      }) => {
        const cleanEmail = email.trim().toLowerCase();
        const displayName =
          name?.trim() || cleanEmail.split("@")[0] || "عضو جدید";

        const existingUser = Object.values(get().usersById).find(
          (u) => u.email?.toLowerCase() === cleanEmail
        );

        const autoPreset =
          avatarPreset ??
          DEFAULT_CHARACTER_POOL[
            Object.keys(get().usersById).length % DEFAULT_CHARACTER_POOL.length
          ];

        const member: User = existingUser
          ? {
              ...existingUser,
              role,
              ...(avatarPreset ? { avatarPreset } : {}),
            }
          : {
              id: createShortId("usr"),
              name: displayName,
              email: cleanEmail,
              role,
              roleTitle: "عضو جدید تیم",
              avatarPreset: autoPreset,
              avatarColor:
                AVATAR_COLORS[
                  Object.keys(get().usersById).length % AVATAR_COLORS.length
                ],
              initials: deriveInitials(displayName),
              presence: "online",
            };

        const ws = get().workspaces.find((w) => w.id === workspaceId);
        const code = ws?.inviteCode ?? workspaceId;

        const invitation: WorkspaceInvitation = {
          id: createShortId("inv"),
          workspaceId,
          email: cleanEmail,
          role,
          inviteLink: `https://taskline.app/invite/${code}`,
          invitedBy: get().currentUserId,
          createdAt: new Date().toISOString(),
        };

        set((state) => ({
          usersById: {
            ...state.usersById,
            [member.id]: member,
          },
          workspaces: state.workspaces.map((w) => {
            if (w.id !== workspaceId) return w;
            const alreadyMember = w.members.some((m) => m.id === member.id);
            return alreadyMember
              ? w
              : { ...w, members: [...w.members, member] };
          }),
          invitations: [invitation, ...state.invitations],
        }));

        void syncWorkspaceInvite({
          workspaceId,
          email: cleanEmail,
          role,
          invitedBy: get().currentUserId,
        });

        return { member, invitation };
      },

      getActiveWorkspace: () => {
        const { workspaces, activeWorkspaceId } = get();
        return (
          workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0]
        );
      },

      getCurrentUser: () => {
        const { usersById, currentUserId } = get();
        return usersById[currentUserId] ?? SEED_CURRENT_USER;
      },

      getUserById: (userId) => get().usersById[userId],
    }),
    {
      name: "taskline-workspace-v2",
      storage: clientLocalStorage,
      skipHydration: true,
      partialize: (state) => ({
        currentUserId: state.currentUserId,
        usersById: state.usersById,
        workspaces: state.workspaces,
        invitations: state.invitations,
        activeWorkspaceId: state.activeWorkspaceId,
      }),
    }
  )
);
