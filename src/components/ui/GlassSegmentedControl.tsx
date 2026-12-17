"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface GlassSegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  layoutId?: string;
  className?: string;
}

export function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel = "انتخاب بازه زمانی",
  layoutId = "taskline-segmented-pill",
  className,
}: GlassSegmentedControlProps<T>) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "glass-specular-top glass-refraction-border glass-refraction-border-bright relative grid w-full items-center rounded-[18px] bg-gradient-to-l from-white/24 via-white/32 to-white/40 p-1.5 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.48),0_12px_32px_-12px_rgba(15,23,42,0.32)]",
        options.length === 2 ? "grid-cols-2" : "grid-cols-3",
        className
      )}
    >
      {options.map((option) => {
        const isActive = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(option.value)}
            className={cn(
              "relative z-10 flex min-h-[44px] cursor-pointer items-center justify-center rounded-[13px] px-3 text-sm font-bold transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200/70 sm:px-4",
              isActive
                ? "text-[#141d38]"
                : "text-[#16203d]/85 hover:text-[#0f172a]"
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{
                  type: "spring",
                  stiffness: 420,
                  damping: 32,
                  mass: 0.85,
                }}
                aria-hidden="true"
                className="glass-segmented-active absolute inset-0 -z-10 rounded-[13px] border border-white/75"
              />
            )}
            <span className="relative z-10">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
