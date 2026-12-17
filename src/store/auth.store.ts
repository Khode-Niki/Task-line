"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SEED_CURRENT_USER } from "@/data/seed";
import type { TeamInvitePayload } from "@/lib/invite";
import type {
  AvatarPresetId,
  EntityId,
  RegisteredAccount,
  User,
  Workspace,
} from "@/types/schema";
import { useChatStore } from "./chat.store";
import { useCollaborationStore } from "./collaboration.store";
import { clientLocalStorage } from "./storage";
import { useWorkspaceStore } from "./workspace.store";

const SEED_ACCOUNTS: RegisteredAccount[] = [
  {
    userId: "usr_arash",
    email: "arash.rad@taskline.app",
    username: "arash",
    password: "123456",
  },
  {
    userId: "usr_sara",
    email: "sara.karimi@taskline.app",
    username: "sara",
    password: "123456",
  },
  {
    userId: "usr_nima",
    email: "nima.tehrani@taskline.app",
    username: "nima",
    password: "123456",
  },
  {
    userId: "usr_amir",
    email: "amir.hosseini@taskline.app",
    username: "amir",
    password: "123456",
  },
  {
    userId: "usr_mahsa",
    email: "mahsa.rezaei@taskline.app",
    username: "mahsa",
    password: "123456",
  },
];

export interface AuthResult {
  ok: boolean;
  error?: string;
  user?: User;
  joinedWorkspace?: Workspace;
}

interface AuthState {
  isAuthenticated: boolean;
  isHydrated: boolean;
  sessionUserId: EntityId | null;
  rememberMe: boolean;
  accounts: RegisteredAccount[];
  pendingInvite: TeamInvitePayload | null;

  markHydrated: () => void;
  setPendingInvite: (invite: TeamInvitePayload | null) => void;
  setRememberMe: (value: boolean) => void;

  loginWithCredentials: (params: {
    identifier: string;
    password: string;
    rememberMe: boolean;
  }) => AuthResult;

  loginDemoUser: () => AuthResult;

  registerAccount: (params: {
    name: string;
    email: string;
    password: string;
    roleTitle?: string;
    avatarPreset?: AvatarPresetId;
    avatar?: string;
    rememberMe?: boolean;
  }) => AuthResult;

  logout: () => void;
  simulateGuestInvite: (invite: TeamInvitePayload) => void;
  resetAuth: () => void;
}

function applyPendingInviteIfPresent(
  user: User,
  invite: TeamInvitePayload | null
): Workspace | undefined {
  if (!invite) return undefined;

  const wsStore = useWorkspaceStore.getState();
  const joined = wsStore.joinWorkspaceByInvite(user, invite);

  useChatStore.getState().postSystemJoinMessage({
    workspaceId: joined.id,
    userId: user.id,
    userName: user.name,
  });

  useCollaborationStore.getState().pushNotification({
    workspaceId: joined.id,
    actorId: user.id,
    type: "invite",
    title: `عضو جدید در «${joined.name}»`,
    message: `${user.name} با لینک دعوت به گروه پیوست.`,
  });

  return joined;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      isHydrated: false,
      sessionUserId: null,
      rememberMe: true,
      accounts: SEED_ACCOUNTS,
      pendingInvite: null,

      markHydrated: () => {
        const state = get();
        if (state.isAuthenticated && state.sessionUserId) {
          useWorkspaceStore.getState().setCurrentUserId(state.sessionUserId);
        }
        set({ isHydrated: true });
      },

      setPendingInvite: (invite) => set({ pendingInvite: invite }),

      setRememberMe: (rememberMe) => set({ rememberMe }),

      loginWithCredentials: ({ identifier, password, rememberMe }) => {
        const cleanId = identifier.trim().toLowerCase().replace(/^@/, "");
        const cleanPass = password.trim();

        if (!cleanId) {
          return {
            ok: false,
            error: "لطفاً ایمیل یا نام کاربری خود را وارد کنید.",
          };
        }
        if (!cleanPass) {
          return { ok: false, error: "لطفاً رمز عبور خود را وارد کنید." };
        }

        const wsStore = useWorkspaceStore.getState();
        const account = get().accounts.find(
          (acc) =>
            acc.email.toLowerCase() === cleanId ||
            acc.username.toLowerCase() === cleanId
        );

        // Also match workspace users by email or display name for smooth local login
        const matchedUser = account
          ? wsStore.usersById[account.userId]
          : Object.values(wsStore.usersById).find(
              (u) =>
                u.email?.toLowerCase() === cleanId ||
                u.name.toLowerCase() === cleanId
            );

        if (!matchedUser) {
          return {
            ok: false,
            error:
              "حسابی با این ایمیل یا نام کاربری یافت نشد. از تب «ساخت حساب جدید» عضو شوید یا ورود سریع دمو را بزنید.",
          };
        }

        if (account && account.password !== cleanPass && cleanPass !== "demo") {
          return {
            ok: false,
            error:
              "رمز عبور نادرست است. (رمز پیش‌فرض حساب‌های دمو ۱۲۳۴۵۶ است)",
          };
        }

        wsStore.setCurrentUserId(matchedUser.id);
        const joinedWorkspace = applyPendingInviteIfPresent(
          matchedUser,
          get().pendingInvite
        );

        set({
          isAuthenticated: true,
          sessionUserId: matchedUser.id,
          rememberMe,
          pendingInvite: null,
        });

        return { ok: true, user: matchedUser, joinedWorkspace };
      },

      loginDemoUser: () => {
        const wsStore = useWorkspaceStore.getState();
        const demoUser = wsStore.usersById[SEED_CURRENT_USER.id] ?? SEED_CURRENT_USER;
        wsStore.setCurrentUserId(demoUser.id);

        const joinedWorkspace = applyPendingInviteIfPresent(
          demoUser,
          get().pendingInvite
        );

        set({
          isAuthenticated: true,
          sessionUserId: demoUser.id,
          rememberMe: true,
          pendingInvite: null,
        });

        return { ok: true, user: demoUser, joinedWorkspace };
      },

      registerAccount: ({
        name,
        email,
        password,
        roleTitle,
        avatarPreset,
        avatar,
        rememberMe = true,
      }) => {
        const cleanName = name.trim();
        const cleanEmail = email.trim().toLowerCase();
        const cleanPass = password.trim();

        if (!cleanName) {
          return { ok: false, error: "لطفاً نام کامل خود را وارد کنید." };
        }
        if (!cleanEmail || !cleanEmail.includes("@")) {
          return { ok: false, error: "لطفاً یک آدرس ایمیل معتبر وارد کنید." };
        }
        if (cleanPass.length < 4) {
          return {
            ok: false,
            error: "رمز عبور باید حداقل ۴ کاراکتر باشد.",
          };
        }

        const wsStore = useWorkspaceStore.getState();
        const createdUser = wsStore.registerNewUser({
          name: cleanName,
          email: cleanEmail,
          roleTitle: roleTitle?.trim() || "عضو تیم",
          avatarPreset,
          avatar,
        });

        const username = cleanEmail.split("@")[0] ?? cleanName;
        const newAccount: RegisteredAccount = {
          userId: createdUser.id,
          email: cleanEmail,
          username,
          password: cleanPass,
        };

        const joinedWorkspace = applyPendingInviteIfPresent(
          createdUser,
          get().pendingInvite
        );

        set((state) => ({
          isAuthenticated: true,
          sessionUserId: createdUser.id,
          rememberMe,
          pendingInvite: null,
          accounts: [
            newAccount,
            ...state.accounts.filter((a) => a.email.toLowerCase() !== cleanEmail),
          ],
        }));

        return { ok: true, user: createdUser, joinedWorkspace };
      },

      logout: () =>
        set({
          isAuthenticated: false,
          sessionUserId: null,
        }),

      simulateGuestInvite: (invite) =>
        set({
          isAuthenticated: false,
          sessionUserId: null,
          pendingInvite: invite,
        }),

      resetAuth: () =>
        set({
          isAuthenticated: false,
          sessionUserId: null,
          rememberMe: true,
          accounts: SEED_ACCOUNTS,
          pendingInvite: null,
        }),
    }),
    {
      name: "taskline-auth-v1",
      storage: clientLocalStorage,
      skipHydration: true,
      partialize: (state) => ({
        isAuthenticated: state.rememberMe ? state.isAuthenticated : false,
        sessionUserId: state.rememberMe ? state.sessionUserId : null,
        rememberMe: state.rememberMe,
        accounts: state.accounts,
      }),
    }
  )
);
