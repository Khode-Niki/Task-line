"use client";

import type { ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bell,
  Database,
  ListChecks,
  LogOut,
  Palette,
  User as UserIcon,
  Users,
} from "lucide-react";
import { GlassPanel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useAuthStore, useSettingsStore, useUIStore } from "@/store";
import type { SettingsTabId } from "@/types/schema";
import { AppearanceSection } from "./AppearanceSection";
import { DataAndShortcutsSection } from "./DataAndShortcutsSection";
import { NotificationsSection } from "./NotificationsSection";
import { ProfileSection } from "./ProfileSection";
import { TasksPreferencesSection } from "./TasksPreferencesSection";
import { WorkspaceTeamSection } from "./WorkspaceTeamSection";

interface SettingsTabConfig {
  id: SettingsTabId;
  label: string;
  shortDesc: string;
  icon: ComponentType<{ className?: string }>;
}

const SETTINGS_TABS: readonly SettingsTabConfig[] = [
  {
    id: "profile",
    label: "پروفایل و حساب کاربری",
    shortDesc: "آواتار، نام و مشخصات",
    icon: UserIcon,
  },
  {
    id: "appearance",
    label: "ظاهر و شیشه",
    shortDesc: "تم پس‌زمینه، مات‌شدگی و تراکم",
    icon: Palette,
  },
  {
    id: "tasks",
    label: "کارها و دسته‌بندی‌ها",
    shortDesc: "برچسب‌ها، تقویم و پومودورو",
    icon: ListChecks,
  },
  {
    id: "workspace",
    label: "فضاهای کاری و تیم",
    shortDesc: "اعضا، نقش‌ها و دعوت‌نامه",
    icon: Users,
  },
  {
    id: "notifications",
    label: "اعلان‌ها و یادآورها",
    shortDesc: "یادآورها، هشدارها و صدا",
    icon: Bell,
  },
  {
    id: "data",
    label: "داده‌ها و میانبرها",
    shortDesc: "پشتیبان JSON و کلیدهای میانبر",
    icon: Database,
  },
] as const;

export function SettingsView() {
  const activeTab = useSettingsStore((s) => s.activeSettingsTab);
  const setActiveTab = useSettingsStore((s) => s.setActiveSettingsTab);
  const setActiveNav = useUIStore((s) => s.setActiveNav);
  const showToast = useUIStore((s) => s.showToast);
  const logout = useAuthStore((s) => s.logout);

  const renderSection = () => {
    switch (activeTab) {
      case "profile":
        return <ProfileSection />;
      case "appearance":
        return <AppearanceSection />;
      case "tasks":
        return <TasksPreferencesSection />;
      case "workspace":
        return <WorkspaceTeamSection />;
      case "notifications":
        return <NotificationsSection />;
      case "data":
        return <DataAndShortcutsSection />;
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      aria-label="تنظیمات تسک‌لاین"
      className="flex flex-1 flex-col gap-5"
    >
      {/* Settings Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white sm:text-2xl">
            تنظیمات تسک‌لاین
          </h2>
          <p className="mt-0.5 text-xs text-white/70">
            شخصی‌سازی کامل تجربه کاربری، موتور شیشه‌ای، تیم‌ها و پشتیبان‌گیری
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              logout();
              showToast("از حساب کاربری خارج شدید", "info");
            }}
            className="inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300/38 bg-rose-500/18 px-3.5 text-xs font-bold text-rose-100 backdrop-blur-xl transition-all hover:border-rose-200/65 hover:bg-rose-500/28"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>خروج از حساب</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveNav("dashboard")}
            className="inline-flex h-9.5 cursor-pointer items-center gap-1.5 rounded-xl border border-white/22 bg-white/12 px-3.5 text-xs font-bold text-white backdrop-blur-xl transition-all hover:border-white/40 hover:bg-white/20"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به داشبورد</span>
          </button>
        </div>
      </div>

      {/* Main Settings Layout: Vertical Glass Sub-Navigation + Active Section */}
      <div className="flex flex-1 flex-col gap-5 xl:flex-row xl:items-start">
        {/* Sub-Navigation (Horizontal scroll pills on mobile/tablet, vertical glass card on xl+) */}
        <GlassPanel
          variant="dark"
          className="w-full shrink-0 p-2.5 xl:w-[265px] xl:p-3"
        >
          <nav
            aria-label="بخش‌های تنظیمات"
            className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 xl:flex-col xl:overflow-visible xl:pb-0"
          >
            {SETTINGS_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "relative flex min-h-[44px] shrink-0 cursor-pointer items-center gap-3 rounded-2xl border px-3.5 py-2.5 text-right transition-all xl:w-full",
                    isActive
                      ? "border-white/30 bg-gradient-to-l from-cyan-300/20 via-purple-300/20 to-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.38),0_8px_22px_-8px_rgba(103,232,249,0.3)]"
                      : "border-transparent text-white/75 hover:bg-white/10 hover:text-white"
                  )}
                >
                  <span
                    className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border",
                      isActive
                        ? "border-cyan-200/50 bg-cyan-300/20 text-cyan-100"
                        : "border-white/12 bg-white/8 text-white/70"
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="whitespace-nowrap text-xs font-bold">
                      {tab.label}
                    </p>
                    <p className="mt-0.5 hidden truncate text-[10.5px] text-white/55 xl:block">
                      {tab.shortDesc}
                    </p>
                  </div>
                </button>
              );
            })}
          </nav>
        </GlassPanel>

        {/* Active Settings Content Panel */}
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {renderSection()}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
