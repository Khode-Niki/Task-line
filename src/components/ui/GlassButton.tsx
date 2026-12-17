import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type GlassButtonVariant = "primary" | "glass" | "glow" | "nav" | "ghost";
export type GlassButtonSize = "sm" | "md" | "lg" | "icon";

export interface GlassButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: GlassButtonVariant;
  size?: GlassButtonSize;
  active?: boolean;
  children: ReactNode;
}

const VARIANT_STYLES: Record<GlassButtonVariant, string> = {
  primary:
    "relative overflow-hidden bg-gradient-to-l from-cyan-400 via-indigo-500 to-purple-500 text-white font-bold border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),0_8px_25px_-4px_rgba(129,140,248,0.58),0_0_20px_-6px_rgba(56,189,248,0.45)] [text-shadow:0_1px_2px_rgba(15,23,42,0.3)] hover:brightness-110 hover:border-white/55 hover:shadow-[inset_0_1px_1.5px_rgba(255,255,255,0.8),0_12px_30px_-4px_rgba(129,140,248,0.72),0_0_24px_-4px_rgba(56,189,248,0.55)] active:scale-[0.98]",
  glass:
    "bg-white/10 text-white border border-white/20 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.32)] hover:bg-white/18 hover:border-white/35 active:scale-[0.985]",
  glow:
    "glass-glow-cta text-white border border-white/30 backdrop-blur-xl hover:brightness-110 hover:border-white/45 active:scale-[0.985]",
  nav:
    "w-full justify-start text-white/80 border border-transparent hover:bg-white/10 hover:text-white",
  ghost:
    "bg-transparent text-current border border-transparent hover:bg-white/15 active:scale-95",
};

const SIZE_STYLES: Record<GlassButtonSize, string> = {
  sm: "h-8 px-3 text-xs rounded-xl gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-11 px-5 text-sm font-medium rounded-2xl gap-2",
  icon: "h-8 w-8 rounded-lg justify-center",
};

export function GlassButton({
  variant = "glass",
  size = "md",
  active = false,
  className,
  type = "button",
  children,
  ...rest
}: GlassButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex cursor-pointer items-center justify-center whitespace-nowrap font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/60 disabled:pointer-events-none disabled:opacity-50",
        VARIANT_STYLES[variant],
        SIZE_STYLES[size],
        variant === "nav" &&
          active &&
          "bg-gradient-to-l from-white/22 via-purple-300/20 to-white/12 text-white border-white/25 backdrop-blur-xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.38),0_8px_22px_-8px_rgba(124,58,237,0.35)]",
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
