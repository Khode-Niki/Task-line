"use client";

import {
  AlarmClock,
  BarChart2,
  Bell,
  CalendarClock,
  UserCheck,
  Volume2,
} from "lucide-react";
import { GlassCard, GlassToggle } from "@/components/ui";
import { playCompletionChime } from "@/lib/sound";
import { useSettingsStore, useUIStore } from "@/store";
import type { NotificationPreferences } from "@/types/schema";

interface NotificationToggleRow {
  key: keyof NotificationPreferences;
  title: string;
  description: string;
  icon: typeof Bell;
  iconColor: string;
}

const TOGGLE_ITEMS: readonly NotificationToggleRow[] = [
  {
    key: "dailyReminders",
    title: "یادآور تسک‌های روزانه",
    description: "ارسال یادآور صبحگاهی برای مرور کارهای برنامه‌ریزی‌شده امروز.",
    icon: CalendarClock,
    iconColor: "text-cyan-200",
  },
  {
    key: "deadlineAlerts",
    title: "هشدار نزدیک شدن به ددلاین",
    description: "اعلان هوشمند پیش از فرا رسیدن زمان تحویل کارهای با اولویت بالا.",
    icon: AlarmClock,
    iconColor: "text-rose-200",
  },
  {
    key: "taskAssignedAlerts",
    title: "اعلان واگذاری تسک جدید توسط هم‌گروهی",
    description: "نمایش اعلان زنده هنگام ارجاع کار جدید یا تغییر مسئول انجام.",
    icon: UserCheck,
    iconColor: "text-emerald-200",
  },
  {
    key: "weeklyDigest",
    title: "گزارش خلاصه عملکرد هفتگی",
    description: "دریافت خلاصه پیشرفت هفته و شاخص تمرکز در پایان هر هفته.",
    icon: BarChart2,
    iconColor: "text-purple-200",
  },
  {
    key: "completionSound",
    title: "صدای تیک تکمیل تسک",
    description: "پخش افکت صوتی شیشه‌ای و ظریف هنگام تکمیل هر وظیفه.",
    icon: Volume2,
    iconColor: "text-amber-200",
  },
] as const;

export function NotificationsSection() {
  const notifications = useSettingsStore((s) => s.notifications);
  const toggleNotificationPref = useSettingsStore(
    (s) => s.toggleNotificationPref
  );
  const showToast = useUIStore((s) => s.showToast);

  return (
    <GlassCard variant="dark" className="p-5 sm:p-6">
      <div className="mb-5 flex items-center gap-2 border-b border-white/12 pb-3.5">
        <Bell className="h-4.5 w-4.5 text-cyan-200" />
        <div>
          <h3 className="text-base font-extrabold text-white">
            اعلان‌ها و یادآورها
          </h3>
          <p className="text-xs text-white/60">
            کنترل دقیق اعلان‌های زنده، یادآورهای روزانه و افکت‌های صوتی تسک‌لاین.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {TOGGLE_ITEMS.map((item) => {
          const Icon = item.icon;
          const isEnabled = notifications[item.key];
          return (
            <div
              key={item.key}
              className="flex items-center justify-between gap-4 rounded-2xl border border-white/14 bg-white/[0.05] px-4 py-3.5 transition-colors hover:bg-white/[0.08]"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/14 bg-white/8">
                  <Icon className={`h-4 w-4 ${item.iconColor}`} />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-xs font-bold text-white sm:text-[13px]">
                      {item.title}
                    </p>
                    {item.key === "completionSound" && isEnabled && (
                      <button
                        type="button"
                        onClick={() => playCompletionChime()}
                        className="cursor-pointer rounded-full border border-cyan-200/35 bg-cyan-300/15 px-2 py-0.5 text-[10px] font-semibold text-cyan-100 hover:bg-cyan-300/25"
                      >
                        تست صدا
                      </button>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-white/60">
                    {item.description}
                  </p>
                </div>
              </div>

              <GlassToggle
                checked={isEnabled}
                ariaLabel={item.title}
                onChange={() => {
                  const willEnable = !isEnabled;
                  toggleNotificationPref(item.key);
                  if (item.key === "completionSound" && willEnable) {
                    playCompletionChime();
                  }
                  showToast("تغییرات با موفقیت ذخیره شد");
                }}
              />
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
