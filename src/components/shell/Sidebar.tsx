"use client";

import { useState, type ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  Calendar,
  CalendarCheck2,
  ChevronDown,
  LayoutGrid,
  ListTodo,
  LogOut,
  MessageSquareText,
  Plus,
  Search,
  Settings,
  UserCog,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import {
  GlassButton,
  GlassPanel,
  MemberAvatar,
  TaskLineLogo,
} from "@/components/ui";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import {
  selectTotalUnreadChatCount,
  useAuthStore,
  useChatStore,
  useSettingsStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { NavigationSection } from "@/types/schema";

interface NavItemConfig {
  id: NavigationSection;
  label: string;
  icon: ComponentType<{ className?: string }>;
}

const NAV_ITEMS: readonly NavItemConfig[] = [
  { id: "dashboard", label: "داشبورد", icon: LayoutGrid },
  { id: "tasks", label: "کارها", icon: ListTodo },
  { id: "calendar", label: "تقویم", icon: Calendar },
  { id: "plans", label: "برنامه‌ها", icon: CalendarCheck2 },
  { id: "analytics", label: "آمار و گزارش", icon: BarChart3 },
  { id: "chat", label: "گفتگوی تیمی", icon: MessageSquareText },
  { id: "settings", label: "تنظیمات", icon: Settings },
] as const;

function SidebarContent({ onCloseMobile }: { onCloseMobile?: () => void }) {
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const activeNav = useUIStore((s) => s.activeNav);
  const setActiveNav = useUIStore((s) => s.setActiveNav);
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);
  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const showToast = useUIStore((s) => s.showToast);
  const setActiveSettingsTab = useSettingsStore((s) => s.setActiveSettingsTab);
  const logout = useAuthStore((s) => s.logout);
  const channels = useChatStore((s) => s.channels);
  const unreadChatCount = selectTotalUnreadChatCount(channels);

  const handleLogout = () => {
    setProfileMenuOpen(false);
    onCloseMobile?.();
    logout();
    showToast("از حساب کاربری خارج شدید", "info");
  };

  return (
    <GlassPanel
      as="aside"
      variant="sidebar"
      aria-label="منوی اصلی تسک‌لاین"
      className="flex h-full w-full flex-col justify-between p-4 sm:p-5"
    >
      <div>
        {/* Brand Identity Header */}
        <div className="mb-3.5 flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <TaskLineLogo variant="appIcon" size={34} />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold tracking-tight text-white">
                تسک‌لاین
              </p>
              <p className="truncate text-[10px] font-semibold tracking-wider text-cyan-200/75 uppercase">
                TaskLine
              </p>
            </div>
          </div>

          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="بستن منو"
              className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/75 hover:bg-white/16 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Workspace Switcher Dropdown (Personal / Team Workspaces) */}
        <WorkspaceSwitcher />

        {/* User Profile Header + Interactive Account Menu */}
        <div className="relative pb-4 pt-1">
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setProfileMenuOpen((prev) => !prev)}
              aria-expanded={profileMenuOpen}
              aria-label="منوی حساب کاربری"
              className={cn(
                "flex min-w-0 flex-1 cursor-pointer items-center justify-between gap-2 rounded-2xl border px-2 py-1.5 text-right transition-all",
                profileMenuOpen
                  ? "border-cyan-200/45 bg-white/14"
                  : "border-transparent hover:border-white/16 hover:bg-white/[0.07]"
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <MemberAvatar user={currentUser} size="lg" showPresence />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold text-white">
                    {currentUser.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-medium text-white/65">
                    {currentUser.planLabel ?? "کاربر ویژه"}
                  </p>
                </div>
              </div>
              <ChevronDown
                className={cn(
                  "h-4 w-4 shrink-0 text-white/60 transition-transform",
                  profileMenuOpen && "rotate-180 text-cyan-200"
                )}
              />
            </button>
          </div>

          <AnimatePresence initial={false}>
            {profileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -6, height: 0 }}
                transition={{ duration: 0.16 }}
                className="mt-2 overflow-hidden rounded-2xl border border-white/18 bg-[#121a35]/85 p-1.5 shadow-lg backdrop-blur-xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    setActiveSettingsTab("profile");
                    setActiveNav("settings");
                    setProfileMenuOpen(false);
                  }}
                  className="flex min-h-[38px] w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-semibold text-white/85 transition-colors hover:bg-white/12 hover:text-white"
                >
                  <UserCog className="h-3.5 w-3.5 text-cyan-200" />
                  <span>ویرایش پروفایل و آواتار</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex min-h-[38px] w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-bold text-rose-200 transition-colors hover:bg-rose-500/20 hover:text-rose-100"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>خروج از حساب</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Real-time Search Input */}
        <div className="relative mb-5">
          <Search className="pointer-events-none absolute top-1/2 right-3.5 h-4 w-4 -translate-y-1/2 text-white/55" />
          <input
            id="taskline-quick-search"
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="جستجو در کارها..."
            aria-label="جستجو در کارها"
            className="h-11 w-full rounded-xl border border-white/18 bg-white/10 pr-10 pl-8 text-base text-white placeholder:text-white/55 backdrop-blur-md shadow-[inset_0_1px_2px_rgba(0,0,0,0.18)] transition-all focus:border-cyan-300/45 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:h-10 md:text-xs"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="پاک کردن جستجو"
              className="absolute top-1/2 left-2.5 flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="flex flex-col gap-1.5" aria-label="ناوبری بخش‌ها">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <GlassButton
                key={item.id}
                variant="nav"
                size="md"
                active={isActive}
                onClick={() => setActiveNav(item.id)}
                className={cn(
                  "h-11 justify-between rounded-[14px] px-3.5 text-[13.5px] font-medium",
                  isActive && "font-bold"
                )}
              >
                <span className="flex items-center gap-2">
                  <Icon
                    className={cn(
                      "h-[18px] w-[18px] shrink-0 transition-colors",
                      isActive ? "text-white" : "text-white/70"
                    )}
                  />
                  <span>{item.label}</span>
                </span>

                {item.id === "chat" && unreadChatCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-cyan-100/65 bg-gradient-to-tr from-cyan-300 to-sky-400 px-1.5 text-[10px] font-extrabold text-[#0f172a] shadow-[0_0_12px_rgba(103,232,249,0.8)]">
                    {toPersianDigits(unreadChatCount)}
                  </span>
                )}
              </GlassButton>
            );
          })}
        </nav>
      </div>

      {/* Bottom Vibrant Gradient Primary CTA Button */}
      <div className="mt-8 pt-2">
        <GlassButton
          variant="primary"
          size="lg"
          onClick={() => openCreateTaskModal()}
          className="h-12 w-full rounded-[16px] text-[13.5px] font-extrabold tracking-tight"
          aria-label="افزودن کار جدید"
        >
          <Plus className="h-4.5 w-4.5 stroke-[2.6]" />
          <span>افزودن کار جدید</span>
        </GlassButton>
      </div>
    </GlassPanel>
  );
}

export function Sidebar() {
  const isMobileOpen = useUIStore((s) => s.isMobileSidebarOpen);
  const setMobileOpen = useUIStore((s) => s.setMobileSidebarOpen);

  return (
    <>
      {/* Desktop Right Sidebar */}
      <div className="hidden w-[280px] shrink-0 p-4 pl-2 lg:flex lg:min-h-screen xl:w-[292px] xl:p-5 xl:pl-2">
        <SidebarContent />
      </div>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 h-[100dvh] w-[295px] max-w-[86vw] p-3 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <SidebarContent onCloseMobile={() => setMobileOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
