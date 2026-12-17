"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface GlassSelectOption<T extends string = string> {
  value: T;
  label: string;
  description?: string;
}

export interface GlassSelectProps<T extends string = string> {
  options: readonly GlassSelectOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  placeholder?: string;
  size?: "sm" | "md";
  className?: string;
}

interface MenuCoords {
  top: number;
  left: number;
  width: number;
  openUpward: boolean;
}

/**
 * Custom futuristic iOS Glassmorphic Select component.
 * Uses a React Portal to document.body with smart viewport flip so the frosted
 * menu never gets clipped by parent GlassCards with overflow-hidden.
 */
export function GlassSelect<T extends string = string>({
  options,
  value,
  onChange,
  ariaLabel,
  placeholder = "انتخاب کنید...",
  size = "md",
  className,
}: GlassSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  const updateCoords = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const estimatedHeight = Math.min(260, options.length * 44 + 16);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openUpward = spaceBelow < estimatedHeight && rect.top > estimatedHeight;

    setCoords({
      top: openUpward ? rect.top - 8 : rect.bottom + 8,
      left: rect.left,
      width: Math.max(rect.width, 148),
      openUpward,
    });
  };

  useLayoutEffect(() => {
    if (!isOpen) return;
    updateCoords();
    const handleReposition = () => updateCoords();
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);
    return () => {
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, options.length]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        menuRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        triggerRef.current?.focus();
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const currentIdx = options.findIndex((o) => o.value === value);
        const delta = e.key === "ArrowDown" ? 1 : -1;
        const nextIdx =
          (currentIdx + delta + options.length) % options.length;
        onChange(options[nextIdx].value);
      }
      if (e.key === "Enter") {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, options, value, onChange]);

  const portalTarget =
    typeof document !== "undefined" ? document.body : null;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-label={ariaLabel}
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "inline-flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/20 bg-white/10 text-right font-semibold text-white backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] transition-all hover:border-white/38 hover:bg-white/16 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60",
          size === "sm" ? "h-8.5 px-3 text-xs" : "h-10.5 px-3.5 text-xs",
          isOpen &&
            "border-cyan-200/70 bg-white/18 shadow-[0_0_18px_-4px_rgba(103,232,249,0.45),inset_0_1px_0_rgba(255,255,255,0.45)]",
          className
        )}
      >
        <span className="truncate">
          {selectedOption?.label ?? placeholder}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-white/70 transition-transform duration-200",
            isOpen && "rotate-180 text-cyan-200"
          )}
        />
      </button>

      {portalTarget &&
        createPortal(
          <AnimatePresence>
            {isOpen && coords && (
              <motion.div
                ref={menuRef}
                role="listbox"
                dir="rtl"
                initial={{
                  opacity: 0,
                  y: coords.openUpward ? 6 : -6,
                  scale: 0.96,
                }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{
                  opacity: 0,
                  y: coords.openUpward ? 6 : -6,
                  scale: 0.96,
                }}
                transition={{ type: "spring", stiffness: 420, damping: 30 }}
                style={{
                  position: "fixed",
                  top: coords.top,
                  left: coords.left,
                  width: coords.width,
                  transform: coords.openUpward
                    ? "translateY(-100%)"
                    : undefined,
                }}
                className="glass-refraction-border glass-refraction-border-bright z-[70] overflow-hidden rounded-2xl bg-[#161f3d]/94 p-1.5 shadow-[0_24px_60px_-10px_rgba(6,10,24,0.88)] backdrop-blur-2xl"
              >
                <div className="flex max-h-[240px] flex-col gap-0.5 overflow-y-auto">
                  {options.map((opt) => {
                    const isSelected = opt.value === value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onChange(opt.value);
                          setIsOpen(false);
                        }}
                        className={cn(
                          "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-right transition-all",
                          isSelected
                            ? "bg-gradient-to-l from-cyan-300/24 via-purple-300/20 to-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.3)]"
                            : "text-white/80 hover:bg-white/12 hover:text-white"
                        )}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold">
                            {opt.label}
                          </p>
                          {opt.description && (
                            <p className="mt-0.5 truncate text-[10px] text-white/55">
                              {opt.description}
                            </p>
                          )}
                        </div>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 shrink-0 text-cyan-200" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          portalTarget
        )}
    </>
  );
}
