"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TaskLineLogo } from "@/components/ui";
import { resolveInvitePayload } from "@/lib/invite";
import { useAuthStore, useWorkspaceStore } from "@/store";
import { AuthPortal } from "./AuthPortal";

interface AuthGateProps {
  children: ReactNode;
}

/**
 * Smart client-side Auth Gate & URL Invite Handler (`/?invite=...`).
 * - Waits for Zustand `localStorage` rehydration before deciding whether to show
 *   the Glass Auth Portal or the main Dashboard (preventing flicker and SSR mismatches).
 * - Automatically parses `?invite=CODE&team=...&from=...` query parameters.
 */
export function AuthGate({ children }: AuthGateProps) {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const simulateGuestInvite = useAuthStore((s) => s.simulateGuestInvite);

  const handledUrlInviteRef = useRef(false);

  useEffect(() => {
    if (!isHydrated || handledUrlInviteRef.current) return;
    if (typeof window === "undefined") return;

    const sp = new URLSearchParams(window.location.search);
    const inviteCode = sp.get("invite");
    if (!inviteCode) return;

    handledUrlInviteRef.current = true;
    const wsState = useWorkspaceStore.getState();
    const resolved = resolveInvitePayload({
      code: inviteCode,
      team: sp.get("team"),
      from: sp.get("from"),
      ws: sp.get("ws"),
      members: sp.get("members"),
      workspaces: wsState.workspaces,
      usersById: wsState.usersById,
    });

    if (resolved) {
      simulateGuestInvite(resolved);
    }
  }, [isHydrated, simulateGuestInvite]);

  const handleAuthenticated = () => {
    if (typeof window !== "undefined" && window.location.search.includes("invite=")) {
      window.history.replaceState(null, "", window.location.pathname || "/");
    }
  };

  if (!isHydrated) {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center gap-3.5 p-6">
        <TaskLineLogo variant="appIcon" size={64} className="animate-pulse" />
        <p className="text-xs font-bold text-white/75">
          در حال آماده‌سازی فضای شیشه‌ای تسک‌لاین...
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {!isAuthenticated ? (
        <motion.div
          key="auth-portal-view"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 0.985 }}
          transition={{ duration: 0.24 }}
          className="w-full"
        >
          <AuthPortal onAuthenticated={handleAuthenticated} />
        </motion.div>
      ) : (
        <motion.div
          key="authenticated-app-view"
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{ duration: 0.26 }}
          className="flex min-h-[100dvh] w-full flex-col"
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
