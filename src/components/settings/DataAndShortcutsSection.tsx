"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Database,
  Download,
  Keyboard,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { GlassButton, GlassCard, GlassPanel } from "@/components/ui";
import { toPersianDigits } from "@/lib/persian";
import {
  useAuthStore,
  useChatStore,
  useCollaborationStore,
  useSettingsStore,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";

type DangerAction = "clear_completed" | "factory_reset" | null;

const KEYBOARD_SHORTCUTS = [
  { keys: ["Ctrl", "N"], altKeys: ["Alt", "N"], label: "افزودن کار جدید" },
  { keys: ["Ctrl", "K"], label: "جستجوی سریع در کارها" },
  { keys: ["Ctrl", "M"], label: "گفتگوی تیمی" },
  { keys: ["Ctrl", ","], label: "باز کردن / بستن تنظیمات" },
  { keys: ["Ctrl", "1"], label: "رفتن به داشبورد" },
  { keys: ["Ctrl", "3"], label: "رفتن به تقویم" },
] as const;

export function DataAndShortcutsSection() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [confirmAction, setConfirmAction] = useState<DangerAction>(null);

  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const clearCompletedTasks = useTasksStore((s) => s.clearCompletedTasks);
  const resetToSeed = useTasksStore((s) => s.resetToSeed);
  const importTasksData = useTasksStore((s) => s.importTasksData);

  const importWorkspaceData = useWorkspaceStore((s) => s.importWorkspaceData);
  const resetWorkspaces = useWorkspaceStore((s) => s.resetWorkspaces);

  const importCollaborationData = useCollaborationStore(
    (s) => s.importCollaborationData
  );
  const resetCollaboration = useCollaborationStore((s) => s.resetCollaboration);

  const importSettings = useSettingsStore((s) => s.importSettings);
  const resetSettings = useSettingsStore((s) => s.resetSettings);

  const showToast = useUIStore((s) => s.showToast);

  const handleExportJson = () => {
    const wsState = useWorkspaceStore.getState();
    const tasksState = useTasksStore.getState();
    const collabState = useCollaborationStore.getState();
    const settingsState = useSettingsStore.getState();

    const backupPayload = {
      app: "TaskLine",
      version: 1,
      exportedAt: new Date().toISOString(),
      workspace: {
        usersById: wsState.usersById,
        workspaces: wsState.workspaces,
        activeWorkspaceId: wsState.activeWorkspaceId,
      },
      tasks: tasksState.tasks,
      categories: tasksState.categories,
      comments: collabState.comments,
      notifications: collabState.notifications,
      settings: {
        meshTheme: settingsState.meshTheme,
        glassBlur: settingsState.glassBlur,
        uiDensity: settingsState.uiDensity,
        reducedMotion: settingsState.reducedMotion,
        weekStartDay: settingsState.weekStartDay,
        timeFormat: settingsState.timeFormat,
        defaultHorizon: settingsState.defaultHorizon,
        focusWorkMinutes: settingsState.focusWorkMinutes,
        focusBreakMinutes: settingsState.focusBreakMinutes,
        notifications: settingsState.notifications,
      },
    };

    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `taskline-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);

    showToast("فایل پشتیبان با موفقیت دانلود شد");
  };

  const handleImportJson = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.tasks)) {
          showToast("فرمت فایل پشتیبان معتبر نیست", "danger");
          return;
        }

        if (parsed.workspace) {
          importWorkspaceData(parsed.workspace);
        }
        importTasksData(parsed.tasks, parsed.categories);
        if (Array.isArray(parsed.comments) && Array.isArray(parsed.notifications)) {
          importCollaborationData(parsed.comments, parsed.notifications);
        }
        if (parsed.settings) {
          importSettings(parsed.settings);
        }

        showToast("اطلاعات از فایل پشتیبان با موفقیت بازیابی شد");
      } catch {
        showToast("خطا در خواندن فایل JSON پشتیبان", "danger");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const executeConfirmedDanger = () => {
    if (confirmAction === "clear_completed") {
      const removed = clearCompletedTasks(activeWorkspace.id);
      showToast(
        removed > 0
          ? `${toPersianDigits(removed)} کار تکمیل‌شده پاکسازی شد`
          : "کار تکمیل‌شده‌ای برای پاکسازی وجود نداشت",
        "info"
      );
    } else if (confirmAction === "factory_reset") {
      if (typeof window !== "undefined") {
        window.localStorage.removeItem("taskline-tasks-v3");
        window.localStorage.removeItem("taskline-tasks-v4");
        window.localStorage.removeItem("taskline-workspace-v2");
        window.localStorage.removeItem("taskline-collab-v2");
        window.localStorage.removeItem("taskline-settings-v1");
        window.localStorage.removeItem("taskline-chat-v1");
        window.localStorage.removeItem("taskline-auth-v1");
      }
      resetWorkspaces();
      resetToSeed();
      resetCollaboration();
      resetSettings();
      useChatStore.getState().resetChat();
      useAuthStore.getState().resetAuth();
      showToast("تمامی اطلاعات به حالت پیش‌فرض بازنشانی شد", "info");
    }
    setConfirmAction(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Export / Import Card */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-white/12 pb-3.5">
          <Database className="h-4.5 w-4.5 text-cyan-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              خروجی و ورودی اطلاعات (پشتیبان‌گیری JSON)
            </h3>
            <p className="text-xs text-white/60">
              از تمام کارها، دسته‌بندی‌ها، فضاهای کاری و تنظیمات خود نسخه پشتیبان بگیرید.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <GlassButton
            variant="glow"
            size="md"
            onClick={handleExportJson}
            className="h-11 rounded-xl px-5 font-bold"
          >
            <Download className="h-4 w-4" />
            <span>دانلود فایل پشتیبان (JSON)</span>
          </GlassButton>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportJson}
            className="hidden"
          />
          <GlassButton
            variant="glass"
            size="md"
            onClick={() => fileInputRef.current?.click()}
            className="h-11 rounded-xl px-5 font-bold"
          >
            <Upload className="h-4 w-4 text-purple-200" />
            <span>بازیابی از فایل پشتیبان</span>
          </GlassButton>
        </div>
      </GlassCard>

      {/* Windows Keyboard Shortcuts Cheat Sheet */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-white/12 pb-3.5">
          <Keyboard className="h-4.5 w-4.5 text-purple-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              میانبرهای صفحه‌کلید ویندوز
            </h3>
            <p className="text-xs text-white/60">
              همه میانبرهای زیر به صورت زنده در سراسر اپلیکیشن فعال هستند.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {KEYBOARD_SHORTCUTS.map((sc) => (
            <div
              key={sc.label}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/14 bg-white/[0.05] px-4 py-3"
            >
              <span className="text-xs font-semibold text-white/90">
                {sc.label}
              </span>
              <div dir="ltr" className="flex shrink-0 items-center gap-1">
                {sc.keys.map((k, idx) => (
                  <span key={k} className="inline-flex items-center gap-1">
                    <kbd className="inline-flex min-w-7 items-center justify-center rounded-lg border border-white/25 bg-white/12 px-2 py-1 font-mono text-[11px] font-bold text-cyan-100 shadow-[inset_0_-2px_0_rgba(0,0,0,0.28),inset_0_1px_0_rgba(255,255,255,0.4)]">
                      {k}
                    </kbd>
                    {idx < sc.keys.length - 1 && (
                      <span className="text-[10px] text-white/45">+</span>
                    )}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Danger Zone */}
      <GlassPanel
        variant="dark"
        className="border border-rose-400/25 bg-rose-950/28 p-5 sm:p-6"
      >
        <div className="mb-4 flex items-center gap-2 border-b border-rose-300/18 pb-3.5">
          <AlertTriangle className="h-4.5 w-4.5 text-rose-300" />
          <div>
            <h3 className="text-base font-extrabold text-rose-100">
              پاکسازی داده‌ها (منطقه حساس)
            </h3>
            <p className="text-xs text-rose-200/70">
              عملیات زیر غیرقابل بازگشت هستند؛ پیش از اجرا می‌توانید فایل پشتیبان بگیرید.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction("clear_completed")}
            className="inline-flex h-10.5 cursor-pointer items-center gap-2 rounded-xl border border-rose-300/35 bg-rose-500/16 px-4 text-xs font-bold text-rose-100 transition-colors hover:bg-rose-500/28"
          >
            <Trash2 className="h-4 w-4" />
            <span>پاکسازی کارهای تکمیل‌شده</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction("factory_reset")}
            className="inline-flex h-10.5 cursor-pointer items-center gap-2 rounded-xl border border-rose-400/50 bg-rose-500/28 px-4 text-xs font-bold text-white shadow-[0_0_20px_rgba(244,63,94,0.25)] transition-colors hover:bg-rose-500/42"
          >
            <RotateCcw className="h-4 w-4" />
            <span>بازنشانی کامل اطلاعات</span>
          </button>
        </div>
      </GlassPanel>

      {/* Glass Confirmation Modal (Bottom Sheet on Mobile, Centered on Desktop) */}
      <AnimatePresence>
        {confirmAction && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center p-0 md:items-center md:p-4"
            role="dialog"
            aria-modal="true"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmAction(null)}
              className="fixed inset-0 bg-[#080d1e]/65 backdrop-blur-md"
            />

            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 36, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="relative z-10 w-full md:max-w-[420px]"
            >
              <GlassPanel
                variant="sidebar"
                brightRefraction
                className="rounded-t-[28px] rounded-b-none bg-[#1c1830]/94 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_32px_80px_-12px_rgba(6,10,24,0.85)] backdrop-blur-2xl md:rounded-[24px] md:p-6"
              >
                <div
                  aria-hidden="true"
                  className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/30 md:hidden"
                />
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-rose-200">
                    <AlertTriangle className="h-5 w-5" />
                    <h4 className="text-base font-extrabold text-white">
                      {confirmAction === "factory_reset"
                        ? "تأیید بازنشانی کامل اطلاعات"
                        : "تأیید پاکسازی کارهای تکمیل‌شده"}
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmAction(null)}
                    aria-label="بستن"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-white/8 text-white/75 hover:bg-white/18 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mb-5 text-xs leading-relaxed text-white/75">
                  {confirmAction === "factory_reset"
                    ? "تمامی کارهای ذخیره‌شده، دسته‌بندی‌های سفارشی، تیم‌ها و تنظیمات محلی پاک شده و برنامه به حالت اولیه بازمی‌گردد. آیا مطمئن هستید؟"
                    : `تمام کارهای «تکمیل شده» در فضای کاری «${activeWorkspace.name}» برای همیشه حذف خواهند شد. آیا ادامه می‌دهید؟`}
                </p>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={executeConfirmedDanger}
                    className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300/50 bg-rose-500/75 px-4 text-xs font-bold text-white shadow-[0_0_20px_rgba(244,63,94,0.4)] hover:bg-rose-500"
                  >
                    <span>بله، انجام شود</span>
                  </button>
                  <GlassButton
                    variant="glass"
                    size="md"
                    onClick={() => setConfirmAction(null)}
                    className="h-10 rounded-xl px-4"
                  >
                    انصراف
                  </GlassButton>
                </div>
              </GlassPanel>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
