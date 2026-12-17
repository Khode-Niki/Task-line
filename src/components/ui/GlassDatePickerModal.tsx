"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
} from "lucide-react";
import { useLiveTodayJalali } from "@/hooks/useLiveTodayJalali";
import { cn } from "@/lib/cn";
import {
  addJalaliDays,
  buildJalaliMonthGrid,
  formatJalaliFullLabel,
  formatJalaliKey,
  getJalaliMonthLength,
  isSameJalaliDate,
  JALALI_MONTH_NAMES,
  JALALI_WEEKDAY_SHORT,
  parseJalaliKey,
  shiftJalaliMonth,
  type JalaliDate,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";
import { GlassButton } from "./GlassButton";
import { GlassPanel } from "./GlassPanel";

export interface GlassDatePickerModalProps {
  isOpen: boolean;
  value: string;
  onChange: (nextDateKey: string, nextDate: JalaliDate) => void;
  onClose: () => void;
  title?: string;
}

const QUICK_OFFSETS = [
  { id: "today", label: "امروز", offset: 0 },
  { id: "tomorrow", label: "فردا", offset: 1 },
  { id: "day_after", label: "پس‌فردا", offset: 2 },
  { id: "next_week", label: "هفته آینده", offset: 7 },
] as const;

export function GlassDatePickerModal({
  isOpen,
  value,
  onChange,
  onClose,
  title = "انتخاب تاریخ",
}: GlassDatePickerModalProps) {
  const today = useLiveTodayJalali();
  const [mounted, setMounted] = useState(false);

  const initialParsed = useMemo(
    () => parseJalaliKey(value) ?? today,
    [value, today]
  );

  const [draftDate, setDraftDate] = useState<JalaliDate>(initialParsed);
  const [viewYear, setViewYear] = useState(initialParsed.jy);
  const [viewMonth, setViewMonth] = useState(initialParsed.jm);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [monthYearPickerOpen, setMonthYearPickerOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Re-sync draft whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    const parsed = parseJalaliKey(value) ?? today;
    setDraftDate(parsed);
    setViewYear(parsed.jy);
    setViewMonth(parsed.jm);
    setMonthYearPickerOpen(false);
  }, [isOpen, value, today]);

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

  const monthCells = useMemo(
    () => buildJalaliMonthGrid(viewYear, viewMonth, today),
    [viewYear, viewMonth, today]
  );

  const monthName = JALALI_MONTH_NAMES[viewMonth - 1] ?? "";
  const yearChoices = useMemo(
    () => [today.jy - 1, today.jy, today.jy + 1, today.jy + 2],
    [today.jy]
  );

  const handleShiftMonth = (delta: -1 | 1) => {
    setSlideDir(delta);
    const next = shiftJalaliMonth(viewYear, viewMonth, delta);
    setViewYear(next.jy);
    setViewMonth(next.jm);
  };

  const handleSelectQuickDate = (offset: number) => {
    const target = addJalaliDays(today, offset);
    setDraftDate(target);
    setViewYear(target.jy);
    setViewMonth(target.jm);
    setMonthYearPickerOpen(false);
  };

  const handlePickMonth = (jm: number) => {
    setViewMonth(jm);
    const maxDay = getJalaliMonthLength(viewYear, jm);
    setDraftDate((prev) => ({
      jy: viewYear,
      jm,
      jd: Math.min(prev.jd, maxDay),
    }));
    setMonthYearPickerOpen(false);
  };

  const handlePickYear = (jy: number) => {
    setViewYear(jy);
    const maxDay = getJalaliMonthLength(jy, viewMonth);
    setDraftDate((prev) => ({
      jy,
      jm: viewMonth,
      jd: Math.min(prev.jd, maxDay),
    }));
  };

  const handleConfirm = () => {
    onChange(formatJalaliKey(draftDate), draftDate);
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

          {/* Centered Desktop Glass Card / Mobile Slide-up Glass Bottom Sheet */}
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
                    <Calendar className="h-4.5 w-4.5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-extrabold text-white">
                      {title}
                    </h3>
                    <p className="mt-0.5 text-[11px] font-medium text-cyan-200/90">
                      {formatJalaliFullLabel(draftDate)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="بستن انتخابگر تاریخ"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/16 bg-white/8 text-white/75 transition-colors hover:bg-white/18 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Quick-Select Glass Pills */}
              <div className="mb-3.5 grid grid-cols-4 gap-1.5">
                {QUICK_OFFSETS.map((item) => {
                  const target = addJalaliDays(today, item.offset);
                  const active = isSameJalaliDate(draftDate, target);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectQuickDate(item.offset)}
                      className={cn(
                        "min-h-[34px] cursor-pointer rounded-xl border px-2 text-[11px] font-bold transition-all active:scale-95",
                        active
                          ? "border-cyan-200/75 bg-cyan-300/24 text-white shadow-[0_0_12px_rgba(103,232,249,0.3)]"
                          : "border-white/15 bg-white/[0.06] text-white/78 hover:border-white/32 hover:bg-white/14 hover:text-white"
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {/* Month & Year Navigation Bar */}
              <div className="mb-3 flex items-center justify-between gap-2 rounded-2xl border border-white/14 bg-white/[0.06] px-2 py-1.5">
                <button
                  type="button"
                  onClick={() => handleShiftMonth(-1)}
                  aria-label="ماه قبل"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/80 transition-colors hover:bg-white/14 hover:text-white active:scale-90"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setMonthYearPickerOpen((prev) => !prev)}
                  className={cn(
                    "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-extrabold text-white transition-all",
                    monthYearPickerOpen
                      ? "border-cyan-200/60 bg-cyan-300/22"
                      : "border-transparent hover:border-white/20 hover:bg-white/10"
                  )}
                >
                  <span>
                    {monthName} {toPersianDigits(viewYear)}
                  </span>
                  <ChevronDown
                    className={cn(
                      "h-3.5 w-3.5 text-cyan-200 transition-transform",
                      monthYearPickerOpen && "rotate-180"
                    )}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => handleShiftMonth(1)}
                  aria-label="ماه بعد"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/80 transition-colors hover:bg-white/14 hover:text-white active:scale-90"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Calendar Grid OR Month/Year Quick-Picker */}
              <AnimatePresence mode="wait" initial={false}>
                {monthYearPickerOpen ? (
                  <motion.div
                    key="month-year-grid"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.16 }}
                    className="space-y-3 py-1"
                  >
                    {/* Year Quick Stepper */}
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        type="button"
                        onClick={() => handlePickYear(viewYear - 1)}
                        aria-label="سال قبل"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/80 hover:bg-white/16"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>

                      <div className="grid flex-1 grid-cols-4 gap-1.5">
                        {yearChoices.map((yr) => {
                          const active = yr === viewYear;
                          return (
                            <button
                              key={yr}
                              type="button"
                              onClick={() => handlePickYear(yr)}
                              className={cn(
                                "h-8 cursor-pointer rounded-xl border text-xs font-bold transition-all",
                                active
                                  ? "border-cyan-200/75 bg-cyan-300/24 text-white"
                                  : "border-white/14 bg-white/[0.05] text-white/70 hover:bg-white/12 hover:text-white"
                              )}
                            >
                              {toPersianDigits(yr)}
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePickYear(viewYear + 1)}
                        aria-label="سال بعد"
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/80 hover:bg-white/16"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                    </div>

                    {/* 12 Persian Months Grid */}
                    <div className="grid grid-cols-3 gap-2">
                      {JALALI_MONTH_NAMES.map((mName, idx) => {
                        const jm = idx + 1;
                        const active = jm === viewMonth;
                        const isCurrentLiveMonth =
                          viewYear === today.jy && jm === today.jm;
                        return (
                          <button
                            key={mName}
                            type="button"
                            onClick={() => handlePickMonth(jm)}
                            className={cn(
                              "relative h-10 cursor-pointer rounded-xl border text-xs font-bold transition-all active:scale-95",
                              active
                                ? "border-white/50 bg-gradient-to-l from-cyan-400 via-indigo-500 to-purple-500 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.6),0_6px_16px_-4px_rgba(129,140,248,0.6)]"
                                : isCurrentLiveMonth
                                  ? "border-cyan-300/50 bg-cyan-300/12 text-cyan-100 hover:bg-cyan-300/22"
                                  : "border-white/14 bg-white/[0.06] text-white/80 hover:bg-white/14 hover:text-white"
                            )}
                          >
                            {mName}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key={`${viewYear}-${viewMonth}`}
                    initial={{ opacity: 0, x: slideDir * -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: slideDir * 14 }}
                    transition={{ duration: 0.18 }}
                  >
                    {/* Weekday Headers (ش تا ج) */}
                    <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
                      {JALALI_WEEKDAY_SHORT.map((letter) => (
                        <span
                          key={letter}
                          className="py-1 text-[11px] font-bold text-white/55"
                        >
                          {letter}
                        </span>
                      ))}
                    </div>

                    {/* 7-Column Jalali Day Matrix */}
                    <div className="grid grid-cols-7 gap-1.5">
                      {monthCells.map((cell) => {
                        const isSelected = isSameJalaliDate(
                          cell.date,
                          draftDate
                        );
                        return (
                          <button
                            key={cell.key}
                            type="button"
                            onClick={() => {
                              setDraftDate(cell.date);
                              if (!cell.isCurrentMonth) {
                                setViewYear(cell.date.jy);
                                setViewMonth(cell.date.jm);
                              }
                            }}
                            aria-pressed={isSelected}
                            aria-label={`${cell.isToday ? "امروز، " : ""}${formatJalaliFullLabel(cell.date)}`}
                            className={cn(
                              "relative flex aspect-square min-h-[40px] cursor-pointer items-center justify-center rounded-xl border text-xs font-bold transition-all active:scale-90",
                              isSelected
                                ? "border-white/55 bg-gradient-to-l from-cyan-400 via-indigo-500 to-purple-500 text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),0_6px_18px_-3px_rgba(129,140,248,0.72)]"
                                : cell.isToday
                                  ? "border-cyan-300/75 bg-cyan-300/16 text-cyan-100 ring-1 ring-cyan-300/50 hover:bg-cyan-300/26"
                                  : cell.isCurrentMonth
                                    ? "border-white/10 bg-white/[0.05] text-white/90 hover:border-white/30 hover:bg-white/14"
                                    : "border-transparent bg-transparent text-white/30 hover:bg-white/8 hover:text-white/60"
                            )}
                          >
                            <span>{toPersianDigits(cell.date.jd)}</span>
                            {cell.isToday && (
                              <span
                                aria-hidden="true"
                                className={cn(
                                  "absolute bottom-1 h-1 w-1 rounded-full",
                                  isSelected
                                    ? "bg-white"
                                    : "bg-cyan-300 shadow-[0_0_6px_rgba(103,232,249,0.95)]"
                                )}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Footer Actions */}
              <div className="mt-4 flex items-center gap-2 border-t border-white/14 pt-3.5">
                <GlassButton
                  type="button"
                  variant="glass"
                  size="md"
                  onClick={() => handleSelectQuickDate(0)}
                  className="h-11 shrink-0 rounded-xl px-3.5 text-xs font-bold"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-cyan-200" />
                  <span>امروز</span>
                </GlassButton>

                <GlassButton
                  type="button"
                  variant="primary"
                  size="md"
                  onClick={handleConfirm}
                  className="h-11 flex-1 rounded-xl text-xs font-extrabold"
                >
                  <Check className="h-4 w-4 stroke-[2.5]" />
                  <span>تایید تاریخ</span>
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
