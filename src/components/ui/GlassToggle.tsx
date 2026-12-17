"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export interface GlassToggleProps {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
  disabled?: boolean;
}

/**
 * Custom iOS-style glowing glass switch engineered cleanly for RTL layouts.
 */
export function GlassToggle({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}: GlassToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange}
      className={cn(
        "relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border p-0.5 transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 disabled:cursor-not-allowed disabled:opacity-45",
        checked
          ? "border-cyan-200/75 bg-gradient-to-l from-cyan-300/80 via-sky-300/75 to-purple-400/85 shadow-[0_0_18px_rgba(103,232,249,0.55),inset_0_1px_0_rgba(255,255,255,0.65)]"
          : "border-white/22 bg-white/12 shadow-[inset_0_1px_2px_rgba(0,0,0,0.25)] hover:bg-white/18"
      )}
    >
      <motion.span
        animate={{ x: checked ? -20 : 0 }}
        transition={{ type: "spring", stiffness: 480, damping: 30 }}
        className={cn(
          "h-5.5 w-5.5 rounded-full bg-white shadow-[0_2px_8px_rgba(15,23,42,0.45)]",
          checked && "shadow-[0_0_12px_rgba(255,255,255,0.9)]"
        )}
      />
    </button>
  );
}
