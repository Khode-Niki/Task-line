"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";
import {
  BarChart3,
  Calendar,
  LayoutGrid,
  Plus,
  Settings,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/store";
import type { NavigationSection } from "@/types/schema";

interface DockTabItem {
  id: NavigationSection;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const RIGHT_TABS: readonly DockTabItem[] = [
  { id: "dashboard", label: "داشبورد", icon: LayoutGrid },
  { id: "calendar", label: "تقویم", icon: Calendar },
] as const;

const LEFT_TABS: readonly DockTabItem[] = [
  { id: "analytics", label: "آمار", icon: BarChart3 },
  { id: "settings", label: "تنظیمات", icon: Settings },
] as const;

/**
 * Floating iOS 27 Glassmorphic Bottom Tab Dock for mobile screens (<768px)
 * with a glowing elevated center "+" Floating Action Button and safe-area inset support.
 */
export function MobileBottomDock() {
  const activeNav = useUIStore((s) => s.activeNav);
  const setActiveNav = useUIStore((s) => s.setActiveNav);
  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);

  const renderTab = (item: DockTabItem) => {
    const Icon = item.icon;
    const isActive =
      activeNav === item.id ||
      (item.id === "dashboard" && activeNav === "tasks");

    return (
      <button
        key={item.id}
        type="button"
        onClick={() => setActiveNav(item.id)}
        aria-current={isActive ? "page" : undefined}
        className={cn(
          "relative flex min-h-[48px] flex-1 cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl px-1 transition-colors active:scale-95",
          isActive ? "text-white" : "text-white/60 hover:text-white/85"
        )}
      >
        {isActive && (
          <motion.span
            layoutId="mobile-dock-active-pill"
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            aria-hidden="true"
            className="absolute inset-x-1 inset-y-1 -z-10 rounded-2xl border border-white/25 bg-gradient-to-b from-cyan-300/24 to-purple-400/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]"
          />
        )}
        <Icon
          className={cn(
            "h-[19px] w-[19px] transition-colors",
            isActive && "text-cyan-200"
          )}
        />
        <span className="text-[10px] font-bold">{item.label}</span>
      </button>
    );
  };

  return (
    <nav
      aria-label="ناوبری پایین موبایل"
      className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-40 md:hidden"
    >
      <div className="glass-refraction-border glass-refraction-border-bright relative mx-auto flex max-w-[440px] items-center justify-between gap-1 rounded-[26px] bg-[#161f3d]/82 px-2 py-1.5 shadow-[0_22px_54px_-10px_rgba(6,10,24,0.85),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-2xl">
        {/* Right pair (داشبورد, تقویم) */}
        <div className="flex flex-1 items-center gap-1">
          {RIGHT_TABS.map(renderTab)}
        </div>

        {/* Center Vibrant Luminous Gradient Floating Action Button (+) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={() => openCreateTaskModal()}
          aria-label="افزودن کار جدید"
          className="relative -mt-6 flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-gradient-to-l from-cyan-400 via-indigo-500 to-purple-500 text-white shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.7),0_10px_28px_-4px_rgba(129,140,248,0.72),0_0_24px_rgba(56,189,248,0.48)] transition-all hover:brightness-110 active:scale-[0.96]"
        >
          <Plus className="h-6 w-6 stroke-[2.8] drop-shadow-sm" />
        </motion.button>

        {/* Left pair (آمار, تنظیمات) */}
        <div className="flex flex-1 items-center gap-1">
          {LEFT_TABS.map(renderTab)}
        </div>
      </div>
    </nav>
  );
}
