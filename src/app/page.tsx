import { AuthGate } from "@/components/auth/AuthGate";
import { AtmosphericBackground } from "@/components/shell/AtmosphericBackground";
import { MobileBottomDock } from "@/components/shell/MobileBottomDock";
import { MobileTopBar } from "@/components/shell/MobileTopBar";
import { Sidebar } from "@/components/shell/Sidebar";
import { TopHeader } from "@/components/shell/TopHeader";
import { WindowShell } from "@/components/shell/WindowShell";
import { WorkspaceContent } from "@/components/dashboard/WorkspaceContent";
import { TaskModal } from "@/components/modals/TaskModal";
import { TaskActivityDrawer } from "@/components/modals/TaskActivityDrawer";
import { WorkspaceModal } from "@/components/modals/WorkspaceModal";
import { NotificationsModal } from "@/components/modals/NotificationsModal";
import { GlassToast } from "@/components/ui";
import { StoreHydration } from "@/components/providers/StoreHydration";

export default function HomePage() {
  return (
    <AtmosphericBackground>
      <StoreHydration />
      <AuthGate>
        <WindowShell>
          {/* Compact Sticky Mobile Top Bar (<768px) */}
          <MobileTopBar />

          {/* Right RTL Navigation Sidebar (persistent lg+, slide-over drawer on mobile/tablet) */}
          <Sidebar />

          {/* Main Workspace Canvas (safe bottom clearance for MobileBottomDock) */}
          <main className="flex min-h-[100dvh] min-w-0 flex-1 flex-col gap-5 px-3.5 pt-4 pb-28 sm:px-6 md:pt-6 md:pb-6 lg:py-6 lg:pr-4 lg:pl-7 xl:p-7 xl:pr-5">
            <TopHeader />
            <WorkspaceContent />
          </main>
        </WindowShell>

        {/* Floating iOS Glass Bottom Dock (<768px) */}
        <MobileBottomDock />

        {/* Modals & Left Slide-Over Follow-Up Drawer */}
        <TaskModal />
        <TaskActivityDrawer />
        <WorkspaceModal />
        <NotificationsModal />
      </AuthGate>
      <GlassToast />
    </AtmosphericBackground>
  );
}
