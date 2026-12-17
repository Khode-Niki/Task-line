"use client";

import { Suspense, useEffect, useRef } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { AuthPortal } from "@/components/auth/AuthPortal";
import { StoreHydration } from "@/components/providers/StoreHydration";
import { AtmosphericBackground } from "@/components/shell/AtmosphericBackground";
import { GlassToast, TaskLineLogo } from "@/components/ui";
import { resolveInvitePayload } from "@/lib/invite";
import { useAuthStore, useWorkspaceStore } from "@/store";

function JoinInviteContent() {
  const params = useParams<{ code: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();

  const isHydrated = useAuthStore((s) => s.isHydrated);
  const simulateGuestInvite = useAuthStore((s) => s.simulateGuestInvite);
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!isHydrated || initializedRef.current) return;
    initializedRef.current = true;

    const rawCode = decodeURIComponent(params?.code ?? "TEAM-742");
    const wsState = useWorkspaceStore.getState();

    const resolved = resolveInvitePayload({
      code: rawCode,
      team: searchParams.get("team"),
      from: searchParams.get("from"),
      ws: searchParams.get("ws"),
      members: searchParams.get("members"),
      workspaces: wsState.workspaces,
      usersById: wsState.usersById,
    });

    if (resolved) {
      simulateGuestInvite(resolved);
    }
  }, [isHydrated, params?.code, searchParams, simulateGuestInvite]);

  if (!isHydrated) {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col items-center justify-center gap-3.5 p-6">
        <TaskLineLogo variant="appIcon" size={64} className="animate-pulse" />
        <p className="text-xs font-bold text-white/75">
          در حال بررسی دعوت‌نامه تیم...
        </p>
      </div>
    );
  }

  return <AuthPortal onAuthenticated={() => router.replace("/")} />;
}

export default function JoinByCodePage() {
  return (
    <AtmosphericBackground>
      <StoreHydration />
      <Suspense
        fallback={
          <div className="flex min-h-[100dvh] w-full items-center justify-center text-xs font-bold text-white/75">
            در حال بارگذاری دعوت‌نامه...
          </div>
        }
      >
        <JoinInviteContent />
      </Suspense>
      <GlassToast />
    </AtmosphericBackground>
  );
}
