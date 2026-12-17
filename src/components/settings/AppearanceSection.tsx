"use client";

import { Check, Layers, Palette, SlidersHorizontal, Sparkles } from "lucide-react";
import { GlassCard, GlassToggle } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useSettingsStore, useUIStore } from "@/store";
import type { GlassBlurLevel, MeshThemeId } from "@/types/schema";

const MESH_THEMES: readonly {
  id: MeshThemeId;
  title: string;
  subtitle: string;
  swatchClass: string;
}[] = [
  {
    id: "aurora",
    title: "شفق قطبی",
    subtitle: "بنفش، فیروزه‌ای و صورتی",
    swatchClass: "mesh-theme-aurora",
  },
  {
    id: "ocean",
    title: "اقیانوس تیره",
    subtitle: "سرمه‌ای عمیق و سبزآبی",
    swatchClass: "mesh-theme-ocean",
  },
  {
    id: "sunset",
    title: "غروب کیهانی",
    subtitle: "بنفش گرم، کهربایی و رز",
    swatchClass: "mesh-theme-sunset",
  },
  {
    id: "monochrome",
    title: "خاکستری مینیمال",
    subtitle: "تک‌رنگ تیره و مدرن",
    swatchClass: "mesh-theme-monochrome",
  },
] as const;

const BLUR_STEPS: readonly { value: GlassBlurLevel; label: string; pxLabel: string }[] = [
  { value: "low", label: "کم", pxLabel: "۱۰px" },
  { value: "medium", label: "متوسط", pxLabel: "۲۴px" },
  { value: "high", label: "زیاد", pxLabel: "۴۲px" },
] as const;

export function AppearanceSection() {
  const meshTheme = useSettingsStore((s) => s.meshTheme);
  const glassBlur = useSettingsStore((s) => s.glassBlur);
  const uiDensity = useSettingsStore((s) => s.uiDensity);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  const setMeshTheme = useSettingsStore((s) => s.setMeshTheme);
  const setGlassBlur = useSettingsStore((s) => s.setGlassBlur);
  const setUIDensity = useSettingsStore((s) => s.setUIDensity);
  const setReducedMotion = useSettingsStore((s) => s.setReducedMotion);
  const showToast = useUIStore((s) => s.showToast);

  const blurIndex = BLUR_STEPS.findIndex((b) => b.value === glassBlur);

  return (
    <div className="flex flex-col gap-5">
      {/* Mesh Gradient Theme Swatches */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-white/12 pb-3.5">
          <Palette className="h-4.5 w-4.5 text-cyan-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              تم پس‌زمینه (Mesh Gradient)
            </h3>
            <p className="text-xs text-white/60">
              انتخاب طیف نوری پس‌زمینه برای شکست نور بهتر در سطوح شیشه‌ای.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {MESH_THEMES.map((theme) => {
            const active = meshTheme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => {
                  setMeshTheme(theme.id);
                  showToast(`تم «${theme.title}» فعال شد`);
                }}
                aria-pressed={active}
                className={cn(
                  "group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border p-2.5 text-right transition-all",
                  active
                    ? "border-cyan-200/80 bg-white/16 shadow-[0_0_24px_-4px_rgba(103,232,249,0.45)]"
                    : "border-white/15 bg-white/[0.05] hover:border-white/35 hover:bg-white/10"
                )}
              >
                {/* Live Swatch Preview */}
                <div
                  className={cn(
                    "relative mb-2.5 h-20 w-full overflow-hidden rounded-xl border border-white/25",
                    theme.swatchClass
                  )}
                >
                  {/* Mini simulated glass card inside swatch */}
                  <div className="absolute inset-x-3 bottom-2.5 h-7 rounded-lg border border-white/35 bg-white/20 backdrop-blur-md" />
                  {active && (
                    <span className="absolute top-2 left-2 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#141c38] shadow-md">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </div>

                <span className="text-xs font-bold text-white">
                  {theme.title}
                </span>
                <span className="mt-0.5 text-[10.5px] text-white/60">
                  {theme.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </GlassCard>

      {/* Glass Blur Engine & Density */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-2 border-b border-white/12 pb-3.5">
          <SlidersHorizontal className="h-4.5 w-4.5 text-purple-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              موتور شیشه و تراکم رابط کاربری
            </h3>
            <p className="text-xs text-white/60">
              شدت مات‌شدگی، ابعاد فونت و رفتار انیمیشن‌ها را تنظیم کنید.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {/* Glass Blur Intensity Slider */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white/90">
                شدت مات‌شدگی شیشه (Glass Blur)
              </span>
              <span className="rounded-full border border-cyan-200/35 bg-cyan-300/15 px-2.5 py-0.5 text-[11px] font-bold text-cyan-100">
                {BLUR_STEPS[blurIndex]?.label} ({BLUR_STEPS[blurIndex]?.pxLabel})
              </span>
            </div>

            <div className="rounded-2xl border border-white/14 bg-white/[0.05] px-4 py-3.5">
              <input
                type="range"
                min={0}
                max={2}
                step={1}
                value={blurIndex}
                aria-label="شدت مات‌شدگی شیشه"
                onChange={(e) => {
                  const next = BLUR_STEPS[Number(e.target.value)]?.value ?? "medium";
                  setGlassBlur(next);
                  showToast("تغییرات با موفقیت ذخیره شد");
                }}
                className="h-2 w-full cursor-pointer accent-cyan-300"
              />
              <div className="mt-2.5 grid grid-cols-3 text-xs">
                {BLUR_STEPS.map((step, idx) => (
                  <button
                    key={step.value}
                    type="button"
                    onClick={() => {
                      setGlassBlur(step.value);
                      showToast("تغییرات با موفقیت ذخیره شد");
                    }}
                    className={cn(
                      "cursor-pointer font-semibold transition-colors",
                      idx === 0 && "text-right",
                      idx === 1 && "text-center",
                      idx === 2 && "text-left",
                      glassBlur === step.value
                        ? "text-cyan-200"
                        : "text-white/55 hover:text-white/85"
                    )}
                  >
                    {step.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* UI Density Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/14 bg-white/[0.05] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <Layers className="h-4 w-4 text-sky-200" />
              <div>
                <p className="text-xs font-bold text-white">
                  اندازه فونت و تراکم محیط
                </p>
                <p className="text-[11px] text-white/55">
                  انتخاب بین فضای باز و خوانا یا نمایش فشرده اطلاعات بیشتر
                </p>
              </div>
            </div>

            <div className="inline-flex rounded-xl border border-white/18 bg-white/8 p-1">
              <button
                type="button"
                onClick={() => {
                  setUIDensity("comfortable");
                  showToast("حالت نمایش «راحت» فعال شد");
                }}
                className={cn(
                  "h-8 cursor-pointer rounded-lg px-3.5 text-xs font-bold transition-all",
                  uiDensity === "comfortable"
                    ? "glass-segmented-active text-[#141d38]"
                    : "text-white/75 hover:text-white"
                )}
              >
                راحت
              </button>
              <button
                type="button"
                onClick={() => {
                  setUIDensity("compact");
                  showToast("حالت نمایش «فشرده» فعال شد");
                }}
                className={cn(
                  "h-8 cursor-pointer rounded-lg px-3.5 text-xs font-bold transition-all",
                  uiDensity === "compact"
                    ? "glass-segmented-active text-[#141d38]"
                    : "text-white/75 hover:text-white"
                )}
              >
                فشرده
              </button>
            </div>
          </div>

          {/* Reduced Motion Toggle */}
          <div className="flex items-center justify-between gap-4 rounded-2xl border border-white/14 bg-white/[0.05] px-4 py-3.5">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 text-fuchsia-200" />
              <div>
                <p className="text-xs font-bold text-white">کاهش انیمیشن‌ها</p>
                <p className="text-[11px] text-white/55">
                  غیرفعال‌سازی جابه‌جایی‌های فنری برای تمرکز بیشتر و مصرف کمتر
                </p>
              </div>
            </div>

            <GlassToggle
              checked={reducedMotion}
              ariaLabel="کاهش انیمیشن‌ها"
              onChange={() => {
                setReducedMotion(!reducedMotion);
                showToast("تغییرات با موفقیت ذخیره شد");
              }}
            />
          </div>
        </div>
      </GlassCard>
    </div>
  );
}
