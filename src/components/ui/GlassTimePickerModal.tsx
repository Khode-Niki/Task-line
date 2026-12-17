"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Clock, Trash2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { parseTaskTimeToMinutes } from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";
import { useSettingsStore } from "@/store";
import { GlassButton } from "./GlassButton";
import { GlassPanel } from "./GlassPanel";

export type PersianDayPeriod = "صبح" | "ظهر" | "عصر" | "شب";

const DAY_PERIODS: readonly PersianDayPeriod[] = [
  "صبح",
  "ظهر",
  "عصر",
  "شب",
] as const;

const QUICK_TIME_PRESETS = [
  { id: "morning", label: "۰۹:۰۰ صبح", hour24: 9, minute: 0, period: "صبح" as const },
  { id: "noon", label: "۱۲:۰۰ ظهر", hour24: 12, minute: 0, period: "ظهر" as const },
  { id: "afternoon", label: "۱۶:۰۰ عصر", hour24: 16, minute: 0, period: "عصر" as const },
  { id: "night", label: "۲۱:۰۰ شب", hour24: 21, minute: 0, period: "شب" as const },
] as const;

const ITEM_HEIGHT = 40;
const VISIBLE_COUNT = 5;
const WHEEL_PADDING = ITEM_HEIGHT * 2; // 2 spacer slots top & bottom

function inferPeriodFromHour24(hour24: number): PersianDayPeriod {
  if (hour24 >= 5 && hour24 <= 11) return "صبح";
  if (hour24 >= 12 && hour24 <= 14) return "ظهر";
  if (hour24 >= 15 && hour24 <= 19) return "عصر";
  return "شب";
}

function parseInitialTime(raw: string): {
  hour24: number;
  minute: number;
  period: PersianDayPeriod;
} {
  const mins = parseTaskTimeToMinutes(raw);
  if (mins === null) {
    return { hour24: 10, minute: 30, period: "صبح" };
  }
  const hour24 = Math.floor(mins / 60) % 24;
  const minute = mins % 60;
  let period = inferPeriodFromHour24(hour24);
  if (raw.includes("صبح")) period = "صبح";
  else if (raw.includes("ظهر")) period = "ظهر";
  else if (raw.includes("عصر")) period = "عصر";
  else if (raw.includes("شب")) period = "شب";
  return { hour24, minute, period };
}

function toHour12(hour24: number): number {
  const h = hour24 % 12;
  return h === 0 ? 12 : h;
}

function toHour24From12(hour12: number, period: PersianDayPeriod): number {
  if (period === "صبح") {
    return hour12 === 12 ? 0 : hour12;
  }
  if (period === "ظهر") {
    return hour12 === 12 ? 12 : (hour12 % 12) + 12;
  }
  // عصر / شب
  return hour12 === 12 ? 0 : (hour12 % 12) + 12;
}

interface WheelColumnProps {
  values: number[];
  selectedValue: number;
  onSelect: (val: number) => void;
}

/**
 * Interactive iOS-style frosted drum wheel column supporting touch-drag scroll snap,
 * mouse-wheel stepping, and direct click-to-select.
 */
function GlassWheelColumn({
  values,
  selectedValue,
  onSelect,
}: WheelColumnProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProgrammaticRef = useRef(false);

  const selectedIndex = Math.max(0, values.indexOf(selectedValue));

  // Keep scroll position centered on selected value
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const targetTop = selectedIndex * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - targetTop) > 2) {
      isProgrammaticRef.current = true;
      el.scrollTo({ top: targetTop, behavior: "smooth" });
      const t = setTimeout(() => {
        isProgrammaticRef.current = false;
      }, 220);
      return () => clearTimeout(t);
    }
  }, [selectedIndex, values.length]);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    };
  }, []);

  const handleScroll = () => {
    if (isProgrammaticRef.current) return;
    if (scrollTimeoutRef.current) clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      const el = listRef.current;
      if (!el) return;
      const idx = Math.round(el.scrollTop / ITEM_HEIGHT);
      const clampedIdx = Math.max(0, Math.min(values.length - 1, idx));
      const nextVal = values[clampedIdx];
      if (nextVal !== undefined && nextVal !== selectedValue) {
        onSelect(nextVal);
      }
    }, 65);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaY) < 4) return;
    e.preventDefault();
    const step = e.deltaY > 0 ? 1 : -1;
    const nextIdx = Math.max(
      0,
      Math.min(values.length - 1, selectedIndex + step)
    );
    const nextVal = values[nextIdx];
    if (nextVal !== undefined && nextVal !== selectedValue) {
      onSelect(nextVal);
    }
  };

  return (
    <div
      className="relative flex-1 overflow-hidden rounded-2xl border border-white/14 bg-black/18"
      style={{ height: ITEM_HEIGHT * VISIBLE_COUNT }}
    >
      {/* Top & bottom glass fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-gradient-to-b from-[#141d3a]/90 via-[#141d3a]/40 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 bg-gradient-to-t from-[#141d3a]/90 via-[#141d3a]/40 to-transparent"
      />

      {/* Scrollable Drum List */}
      <div
        ref={listRef}
        onScroll={handleScroll}
        onWheel={handleWheel}
        className="no-scrollbar relative z-20 h-full snap-y snap-mandatory overflow-y-auto"
        style={{
          paddingTop: WHEEL_PADDING,
          paddingBottom: WHEEL_PADDING,
        }}
      >
        {values.map((val, idx) => {
          const distance = Math.abs(idx - selectedIndex);
          const isSelected = val === selectedValue;
          return (
            <button
              key={val}
              type="button"
              onClick={() => onSelect(val)}
              aria-pressed={isSelected}
              style={{ height: ITEM_HEIGHT }}
              className={cn(
                "flex w-full snap-center cursor-pointer items-center justify-center font-mono transition-all duration-150",
                isSelected
                  ? "scale-110 text-xl font-extrabold text-white drop-shadow-[0_0_12px_rgba(103,232,249,0.7)]"
                  : distance === 1
                    ? "text-sm font-semibold text-white/58 hover:text-white/85"
                    : "text-xs font-medium text-white/28 hover:text-white/60"
              )}
            >
              {toPersianDigits(String(val).padStart(2, "0"))}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface GlassTimePickerModalProps {
  isOpen: boolean;
  value: string;
  onChange: (nextTime: string) => void;
  onClose: () => void;
  title?: string;
}

export function GlassTimePickerModal({
  isOpen,
  value,
  onChange,
  onClose,
  title = "انتخاب ساعت",
}: GlassTimePickerModalProps) {
  const timeFormat = useSettingsStore((s) => s.timeFormat);
  const [mounted, setMounted] = useState(false);

  const [hour24, setHour24] = useState(10);
  const [hour12, setHour12] = useState(10);
  const [minute, setMinute] = useState(30);
  const [period, setPeriod] = useState<PersianDayPeriod>("صبح");
  const [exactMinuteMode, setExactMinuteMode] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Re-sync draft state whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    const parsed = parseInitialTime(value);
    setHour24(parsed.hour24);
    setHour12(toHour12(parsed.hour24));
    setMinute(parsed.minute);
    setPeriod(parsed.period);
    setExactMinuteMode(parsed.minute % 5 !== 0);
  }, [isOpen, value]);

  // Capture Escape exclusively so parent modal stays open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown, true);
    return () => window.removeEventListener("keydown", onKeyDown, true);
  }, [isOpen, onClose]);

  const hourValues = useMemo(
    () =>
      timeFormat === "24h"
        ? Array.from({ length: 24 }, (_, i) => i)
        : Array.from({ length: 12 }, (_, i) => i + 1),
    [timeFormat]
  );

  const minuteValues = useMemo(
    () =>
      exactMinuteMode
        ? Array.from({ length: 60 }, (_, i) => i)
        : Array.from({ length: 12 }, (_, i) => i * 5),
    [exactMinuteMode]
  );

  const effectiveMinute = exactMinuteMode
    ? minute
    : Math.round(minute / 5) * 5 >= 60
      ? 55
      : Math.round(minute / 5) * 5;

  const formattedPreview = useMemo(() => {
    const minStr = String(effectiveMinute).padStart(2, "0");
    if (timeFormat === "24h") {
      const hStr = String(hour24).padStart(2, "0");
      return toPersianDigits(`${hStr}:${minStr}`);
    }
    const hStr = String(hour12).padStart(2, "0");
    return `${toPersianDigits(`${hStr}:${minStr}`)} ${period}`;
  }, [timeFormat, hour24, hour12, effectiveMinute, period]);

  const handleSelectHour = (nextVal: number) => {
    if (timeFormat === "24h") {
      setHour24(nextVal);
      setHour12(toHour12(nextVal));
      setPeriod(inferPeriodFromHour24(nextVal));
    } else {
      setHour12(nextVal);
      setHour24(toHour24From12(nextVal, period));
    }
  };

  const handleSelectPeriod = (nextPeriod: PersianDayPeriod) => {
    setPeriod(nextPeriod);
    setHour24(toHour24From12(hour12, nextPeriod));
  };

  const handleApplyPreset = (preset: (typeof QUICK_TIME_PRESETS)[number]) => {
    setHour24(preset.hour24);
    setHour12(toHour12(preset.hour24));
    setMinute(preset.minute);
    setPeriod(preset.period);
    setExactMinuteMode(false);
  };

  const handleConfirm = () => {
    onChange(formattedPreview);
    onClose();
  };

  const handleClear = () => {
    onChange("");
    onClose();
  };

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          dir="rtl"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="fixed inset-0 z-[80] flex items-end justify-center p-0 md:items-center md:p-5"
        >
          {/* Dimmed Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 bg-[#070b1a]/65 backdrop-blur-md"
          />

          {/* Centered Desktop Modal / Mobile Glass Bottom Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 44, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 380, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full md:max-w-[400px]"
          >
            <GlassPanel
              variant="sidebar"
              glow="iridescent"
              specularTop
              refractionBorder
              brightRefraction
              className="max-h-[90dvh] overflow-y-auto rounded-t-[28px] rounded-b-none bg-[#162040]/92 px-4 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_32px_90px_-12px_rgba(4,8,24,0.9)] backdrop-blur-2xl md:rounded-[26px] md:p-5"
            >
              {/* Mobile Drag Handle */}
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/30 md:hidden"
              />

              {/* Header */}
              <div className="mb-3.5 flex items-center justify-between gap-2 border-b border-white/14 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/35 bg-gradient-to-br from-cyan-400 via-indigo-500 to-purple-500 text-white shadow-[0_6px_18px_-4px_rgba(129,140,248,0.65)]">
                    <Clock className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      {title}
                    </h3>
                    <p className="mt-0.5 text-xs font-bold text-cyan-200">
                      {formattedPreview}
                      {timeFormat === "24h" ? ` (${period})` : ""}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="بستن انتخابگر ساعت"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/16 bg-white/8 text-white/75 transition-colors hover:bg-white/18 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick Preset Time Chips */}
              <div className="mb-3.5 flex flex-wrap items-center gap-1.5">
                {QUICK_TIME_PRESETS.map((preset) => {
                  const isActive =
                    hour24 === preset.hour24 && effectiveMinute === preset.minute;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className={cn(
                        "min-h-[34px] cursor-pointer rounded-xl border px-2.5 text-[11px] font-bold transition-all active:scale-95",
                        isActive
                          ? "border-cyan-200/75 bg-cyan-300/24 text-white shadow-[0_0_12px_rgba(103,232,249,0.3)]"
                          : "border-white/15 bg-white/[0.06] text-white/80 hover:border-white/32 hover:bg-white/14 hover:text-white"
                      )}
                    >
                      {preset.label}
                    </button>
                  );
                })}

                <button
                  type="button"
                  onClick={handleClear}
                  className="min-h-[34px] cursor-pointer rounded-xl border border-rose-300/30 bg-rose-500/14 px-2.5 text-[11px] font-bold text-rose-200 transition-colors hover:border-rose-300/55 hover:bg-rose-500/24 active:scale-95"
                >
                  بدون ساعت
                </button>
              </div>

              {/* Minute Step Precision Toggle */}
              <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
                <span className="text-[11px] font-semibold text-white/65">
                  حالت نمایش: {timeFormat === "24h" ? "۲۴ ساعته" : "۱۲ ساعته"}
                </span>
                <button
                  type="button"
                  onClick={() => setExactMinuteMode((prev) => !prev)}
                  className={cn(
                    "cursor-pointer rounded-full border px-2.5 py-0.5 text-[10px] font-bold transition-colors",
                    exactMinuteMode
                      ? "border-cyan-200/65 bg-cyan-300/22 text-cyan-100"
                      : "border-white/16 bg-white/8 text-white/70 hover:bg-white/14 hover:text-white"
                  )}
                >
                  {exactMinuteMode ? "گام ۱ دقیقه‌ای (دقیق)" : "گام ۵ دقیقه‌ای"}
                </button>
              </div>

              {/* Column Labels (Hour on visual left, Minute on visual right) */}
              <div dir="ltr" className="mb-1.5 grid grid-cols-2 gap-6 text-center">
                <span className="text-[11px] font-bold text-white/60">
                  ساعت
                </span>
                <span className="text-[11px] font-bold text-white/60">
                  دقیقه
                </span>
              </div>

              {/* Dual iOS Drum Wheels (Hour : Minute) with Exact Centered Luminous Highlight Bar */}
              <div className="relative">
                {/* Sub-pixel centered glowing selection bar aligned across both drums */}
                <div
                  aria-hidden="true"
                  style={{ height: ITEM_HEIGHT }}
                  className="pointer-events-none absolute inset-x-1 top-1/2 z-10 -translate-y-1/2 rounded-xl border border-cyan-200/45 bg-gradient-to-l from-cyan-400/20 via-indigo-500/22 to-purple-500/22 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_0_20px_-6px_rgba(129,140,248,0.55)]"
                />

                {/* LTR container so Hour is on visual left and Minute is on visual right (۱۰ : ۳۰) */}
                <div dir="ltr" className="relative flex items-center gap-2.5">
                  <GlassWheelColumn
                    values={hourValues}
                    selectedValue={timeFormat === "24h" ? hour24 : hour12}
                    onSelect={handleSelectHour}
                  />

                  <span
                    aria-hidden="true"
                    className="relative z-20 text-xl font-extrabold text-cyan-200 drop-shadow-[0_0_10px_rgba(103,232,249,0.75)]"
                  >
                    :
                  </span>

                  <GlassWheelColumn
                    values={minuteValues}
                    selectedValue={effectiveMinute}
                    onSelect={setMinute}
                  />
                </div>
              </div>

              {/* Persian Period Selector (صبح / ظهر / عصر / شب) in 12h mode */}
              {timeFormat === "12h" && (
                <div className="mt-3.5 grid grid-cols-4 gap-1.5">
                  {DAY_PERIODS.map((p) => {
                    const active = period === p;
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleSelectPeriod(p)}
                        aria-pressed={active}
                        className={cn(
                          "h-10 cursor-pointer rounded-xl border text-xs font-extrabold transition-all active:scale-95",
                          active
                            ? "border-white/50 bg-gradient-to-l from-cyan-400 via-indigo-500 to-purple-500 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_16px_-4px_rgba(129,140,248,0.6)]"
                            : "border-white/15 bg-white/[0.06] text-white/75 hover:border-white/30 hover:bg-white/14 hover:text-white"
                        )}
                      >
                        {p}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Footer Actions */}
              <div className="mt-4 flex items-center gap-2 border-t border-white/14 pt-3.5">
                <GlassButton
                  type="button"
                  variant="glass"
                  size="md"
                  onClick={handleClear}
                  className="h-11 shrink-0 rounded-xl px-3.5 text-xs font-bold text-rose-200 hover:border-rose-300/45 hover:bg-rose-500/20 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>حذف ساعت</span>
                </GlassButton>

                <GlassButton
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleConfirm}
                  className="h-11 flex-1 rounded-xl text-xs font-extrabold"
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>تایید ساعت</span>
                </GlassButton>
              </div>
            </GlassPanel>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
