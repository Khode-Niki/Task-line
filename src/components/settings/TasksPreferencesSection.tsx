"use client";

import { useState, type FormEvent } from "react";
import {
  Calendar,
  Check,
  Clock,
  Pencil,
  Plus,
  Tag,
  Timer,
  Trash2,
  X,
} from "lucide-react";
import { GlassButton, GlassCard } from "@/components/ui";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import { useSettingsStore, useTasksStore, useUIStore } from "@/store";
import type {
  CategoryColorToken,
  TaskHorizon,
  TimeFormat,
  WeekStartDay,
} from "@/types/schema";

const COLOR_OPTIONS: readonly {
  token: CategoryColorToken;
  label: string;
  swatchClass: string;
  pillClass: string;
}[] = [
  {
    token: "sky",
    label: "آبی",
    swatchClass: "bg-sky-300",
    pillClass: "bg-sky-200/80 text-[#173056]",
  },
  {
    token: "violet",
    label: "بنفش",
    swatchClass: "bg-purple-300",
    pillClass: "bg-purple-200/80 text-[#3b1f5e]",
  },
  {
    token: "amber",
    label: "کهربایی",
    swatchClass: "bg-amber-300",
    pillClass: "bg-amber-200/85 text-[#5c3412]",
  },
  {
    token: "emerald",
    label: "سبز",
    swatchClass: "bg-emerald-300",
    pillClass: "bg-emerald-200/80 text-[#124536]",
  },
  {
    token: "rose",
    label: "صورتی",
    swatchClass: "bg-rose-300",
    pillClass: "bg-rose-200/80 text-[#5e1830]",
  },
  {
    token: "cyan",
    label: "فیروزه‌ای",
    swatchClass: "bg-cyan-300",
    pillClass: "bg-cyan-200/80 text-[#0d3b4c]",
  },
] as const;

const WEEK_START_OPTIONS: { value: WeekStartDay; label: string }[] = [
  { value: "saturday", label: "شنبه" },
  { value: "sunday", label: "یکشنبه" },
  { value: "monday", label: "دوشنبه" },
];

const TIME_FORMAT_OPTIONS: { value: TimeFormat; label: string }[] = [
  { value: "12h", label: "۱۲ ساعته" },
  { value: "24h", label: "۲۴ ساعته" },
];

const HORIZON_OPTIONS: { value: TaskHorizon; label: string }[] = [
  { value: "daily", label: "روزانه" },
  { value: "weekly", label: "هفتگی" },
  { value: "monthly", label: "ماهانه" },
];

export function TasksPreferencesSection() {
  const categories = useTasksStore((s) => s.categories);
  const tasks = useTasksStore((s) => s.tasks);
  const addCategory = useTasksStore((s) => s.addCategory);
  const updateCategory = useTasksStore((s) => s.updateCategory);
  const deleteCategory = useTasksStore((s) => s.deleteCategory);

  const weekStartDay = useSettingsStore((s) => s.weekStartDay);
  const timeFormat = useSettingsStore((s) => s.timeFormat);
  const defaultHorizon = useSettingsStore((s) => s.defaultHorizon);
  const focusWorkMinutes = useSettingsStore((s) => s.focusWorkMinutes);
  const focusBreakMinutes = useSettingsStore((s) => s.focusBreakMinutes);

  const setWeekStartDay = useSettingsStore((s) => s.setWeekStartDay);
  const setTimeFormat = useSettingsStore((s) => s.setTimeFormat);
  const setDefaultHorizon = useSettingsStore((s) => s.setDefaultHorizon);
  const setFocusDurations = useSettingsStore((s) => s.setFocusDurations);
  const showToast = useUIStore((s) => s.showToast);

  const [newName, setNewName] = useState("");
  const [newColor, setNewColor] = useState<CategoryColorToken>("rose");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editColor, setEditColor] = useState<CategoryColorToken>("sky");

  const handleAddCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = addCategory(newName, newColor);
    if (!created) {
      showToast("این دسته‌بندی از قبل وجود دارد", "danger");
      return;
    }
    setNewName("");
    showToast(`دسته‌بندی «${created.name}» اضافه شد`);
  };

  const startEdit = (id: string, name: string, colorToken: CategoryColorToken) => {
    setEditingId(id);
    setEditName(name);
    setEditColor(colorToken);
  };

  const saveEdit = () => {
    if (!editingId || !editName.trim()) return;
    updateCategory(editingId, editName, editColor);
    setEditingId(null);
    showToast("تغییرات با موفقیت ذخیره شد");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Category Manager */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-white/12 pb-3.5">
          <Tag className="h-4.5 w-4.5 text-cyan-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              مدیریت دسته‌بندی‌ها
            </h3>
            <p className="text-xs text-white/60">
              دسته‌بندی‌های سفارشی بسازید یا رنگ و نام برچسب‌های فعلی را ویرایش کنید.
            </p>
          </div>
        </div>

        {/* Existing Categories */}
        <div className="mb-5 flex flex-col gap-2">
          {categories.map((cat) => {
            const count = tasks.filter((t) => t.category === cat.name).length;
            const colorInfo =
              COLOR_OPTIONS.find((c) => c.token === cat.colorToken) ??
              COLOR_OPTIONS[0];
            const isEditing = editingId === cat.id;

            return (
              <div
                key={cat.id}
                className="flex flex-wrap items-center justify-between gap-2.5 rounded-2xl border border-white/14 bg-white/[0.05] px-3.5 py-2.5"
              >
                {isEditing ? (
                  <div className="flex flex-1 flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="h-8.5 min-w-[140px] flex-1 rounded-xl border border-cyan-300/50 bg-white/12 px-3 text-xs text-white focus:outline-none"
                    />
                    <div className="flex items-center gap-1.5">
                      {COLOR_OPTIONS.map((c) => (
                        <button
                          key={c.token}
                          type="button"
                          onClick={() => setEditColor(c.token)}
                          title={c.label}
                          className={cn(
                            "h-5.5 w-5.5 cursor-pointer rounded-full border-2 transition-transform",
                            c.swatchClass,
                            editColor === c.token
                              ? "scale-110 border-white"
                              : "border-transparent opacity-70 hover:opacity-100"
                          )}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={saveEdit}
                      aria-label="ذخیره"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-emerald-400/25 text-emerald-200 hover:bg-emerald-400/40"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      aria-label="انصراف"
                      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-white/10 text-white/75 hover:bg-white/20"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-3 py-1 text-xs font-bold",
                          colorInfo.pillClass
                        )}
                      >
                        {cat.name}
                      </span>
                      <span className="text-[11px] text-white/55">
                        {toPersianDigits(count)} کار ثبت‌شده
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          startEdit(cat.id, cat.name, cat.colorToken)
                        }
                        aria-label={`ویرایش ${cat.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/14 bg-white/8 text-white/75 hover:bg-white/18 hover:text-white"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={categories.length <= 1}
                        onClick={() => {
                          deleteCategory(cat.id);
                          showToast(`دسته‌بندی «${cat.name}» حذف شد`, "info");
                        }}
                        aria-label={`حذف ${cat.name}`}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/14 bg-white/8 text-white/75 hover:border-rose-300/50 hover:bg-rose-500/25 hover:text-rose-100 disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Add Custom Category Form */}
        <form
          onSubmit={handleAddCategory}
          className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-white/14 bg-white/[0.04] p-3"
        >
          <input
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="نام دسته‌بندی جدید (مثلاً: مالی، پروژه)..."
            className="h-11 min-w-[180px] flex-1 rounded-xl border border-white/18 bg-white/10 px-3 text-base text-white placeholder:text-white/45 focus:border-cyan-300/55 focus:outline-none md:h-9.5 md:text-xs"
          />

          <div className="flex items-center gap-1.5 px-1">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c.token}
                type="button"
                onClick={() => setNewColor(c.token)}
                title={c.label}
                className={cn(
                  "h-6 w-6 cursor-pointer rounded-full border-2 transition-all",
                  c.swatchClass,
                  newColor === c.token
                    ? "scale-110 border-white shadow-[0_0_10px_rgba(255,255,255,0.6)]"
                    : "border-transparent opacity-65 hover:opacity-100"
                )}
              />
            ))}
          </div>

          <GlassButton
            type="submit"
            variant="glow"
            size="sm"
            className="h-9.5 rounded-xl px-4 font-bold"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>افزودن</span>
          </GlassButton>
        </form>
      </GlassCard>

      {/* Calendar, Time & Default Horizon */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-white/12 pb-3.5">
          <Calendar className="h-4.5 w-4.5 text-purple-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              تنظیمات تقویم، زمان و پیش‌فرض‌ها
            </h3>
            <p className="text-xs text-white/60">
              شخصی‌سازی ساختار تقویم شمسی و حالت پیش‌فرض ثبت کارهای جدید.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Week Start Day */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3">
            <span className="text-xs font-bold text-white/90">
              روز شروع هفته
            </span>
            <div className="inline-flex rounded-xl border border-white/16 bg-white/8 p-1">
              {WEEK_START_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setWeekStartDay(opt.value);
                    showToast("تغییرات با موفقیت ذخیره شد");
                  }}
                  className={cn(
                    "h-8 cursor-pointer rounded-lg px-3 text-xs font-bold transition-all",
                    weekStartDay === opt.value
                      ? "glass-segmented-active text-[#141d38]"
                      : "text-white/75 hover:text-white"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Time Format */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3">
            <span className="flex items-center gap-1.5 text-xs font-bold text-white/90">
              <Clock className="h-3.5 w-3.5 text-cyan-200" />
              <span>فرمت نمایش ساعت</span>
            </span>
            <div className="inline-flex rounded-xl border border-white/16 bg-white/8 p-1">
              {TIME_FORMAT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setTimeFormat(opt.value);
                    showToast("تغییرات با موفقیت ذخیره شد");
                  }}
                  className={cn(
                    "h-8 cursor-pointer rounded-lg px-3.5 text-xs font-bold transition-all",
                    timeFormat === opt.value
                      ? "glass-segmented-active text-[#141d38]"
                      : "text-white/75 hover:text-white"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Default Task Horizon */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3">
            <span className="text-xs font-bold text-white/90">
              افق پیش‌فرض هنگام ساخت تسک جدید
            </span>
            <div className="inline-flex rounded-xl border border-white/16 bg-white/8 p-1">
              {HORIZON_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setDefaultHorizon(opt.value);
                    showToast("تغییرات با موفقیت ذخیره شد");
                  }}
                  className={cn(
                    "h-8 cursor-pointer rounded-lg px-3 text-xs font-bold transition-all",
                    defaultHorizon === opt.value
                      ? "glass-segmented-active text-[#141d38]"
                      : "text-white/75 hover:text-white"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Pomodoro / Focus Defaults */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-white/12 pb-3.5">
          <Timer className="h-4.5 w-4.5 text-emerald-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              تایمر تمرکز (پومودورو و شاخص بازدهی)
            </h3>
            <p className="text-xs text-white/60">
              بازه کار عمیق و استراحت کوتاه متصل به کارت «تمرکز و بازدهی» داشبورد.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2.5 rounded-2xl border border-white/14 bg-white/[0.05] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/85">
                زمان کار متمرکز
              </span>
              <span className="rounded-full bg-cyan-300/20 px-2.5 py-0.5 text-xs font-extrabold text-cyan-100">
                {toPersianDigits(focusWorkMinutes)} دقیقه
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={60}
              step={5}
              value={focusWorkMinutes}
              onChange={(e) => {
                setFocusDurations(Number(e.target.value), focusBreakMinutes);
                showToast("تنظیمات تایمر تمرکز ذخیره شد");
              }}
              className="h-2 w-full cursor-pointer accent-cyan-300"
            />
            <div className="flex justify-between text-[10.5px] text-white/55">
              <span>{toPersianDigits(15)} دقیقه</span>
              <span>{toPersianDigits(25)} دقیقه</span>
              <span>{toPersianDigits(45)} دقیقه</span>
              <span>{toPersianDigits(60)} دقیقه</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 rounded-2xl border border-white/14 bg-white/[0.05] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/85">
                زمان استراحت کوتاه
              </span>
              <span className="rounded-full bg-purple-300/20 px-2.5 py-0.5 text-xs font-extrabold text-purple-100">
                {toPersianDigits(focusBreakMinutes)} دقیقه
              </span>
            </div>
            <input
              type="range"
              min={3}
              max={20}
              step={1}
              value={focusBreakMinutes}
              onChange={(e) => {
                setFocusDurations(focusWorkMinutes, Number(e.target.value));
                showToast("تنظیمات تایمر تمرکز ذخیره شد");
              }}
              className="h-2 w-full cursor-pointer accent-purple-300"
            />
            <div className="flex justify-between text-[10.5px] text-white/55">
              <span>{toPersianDigits(3)} دقیقه</span>
              <span>{toPersianDigits(5)} دقیقه</span>
              <span>{toPersianDigits(10)} دقیقه</span>
              <span>{toPersianDigits(20)} دقیقه</span>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
