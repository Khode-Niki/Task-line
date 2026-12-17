import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type GlassVariant = "frosted" | "light" | "medium" | "dark" | "sidebar";
export type GlassGlow = "none" | "cyan" | "purple" | "iridescent";

export interface GlassPanelProps<T extends ElementType = "div"> {
  as?: T;
  variant?: GlassVariant;
  glow?: GlassGlow;
  specularTop?: boolean;
  refractionBorder?: boolean;
  brightRefraction?: boolean;
  className?: string;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<GlassVariant, string> = {
  frosted:
    "bg-white/10 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_20px_48px_-16px_rgba(12,18,40,0.42)]",
  light:
    "bg-white/26 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.52),0_18px_42px_-16px_rgba(22,30,64,0.28)]",
  medium:
    "bg-[#44507a]/28 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.32),0_20px_46px_-16px_rgba(14,20,44,0.36)]",
  dark:
    "bg-[#19233e]/44 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_22px_50px_-16px_rgba(8,14,32,0.52)]",
  sidebar:
    "bg-[#212b46]/50 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.28),0_24px_56px_-14px_rgba(8,13,30,0.55)]",
};

const GLOW_CLASSES: Record<GlassGlow, string> = {
  none: "",
  cyan: "shadow-[0_0_34px_-10px_rgba(103,232,249,0.45),0_22px_50px_-16px_rgba(8,14,32,0.5)]",
  purple:
    "shadow-[0_0_34px_-10px_rgba(192,132,252,0.45),0_22px_50px_-16px_rgba(8,14,32,0.5)]",
  iridescent:
    "shadow-[0_0_38px_-10px_rgba(125,211,252,0.42),0_0_26px_-12px_rgba(216,180,254,0.42),0_22px_50px_-16px_rgba(8,14,32,0.48)]",
};

export function GlassPanel<T extends ElementType = "div">({
  as,
  variant = "frosted",
  glow = "none",
  specularTop = true,
  refractionBorder = true,
  brightRefraction,
  className,
  children,
  ...rest
}: GlassPanelProps<T> &
  Omit<ComponentPropsWithoutRef<T>, keyof GlassPanelProps<T>>) {
  const Component = as ?? "div";
  const useBrightBorder = brightRefraction ?? variant === "light";

  return (
    <Component
      className={cn(
        "taskline-blur relative overflow-hidden rounded-[22px] transition-all duration-300",
        VARIANT_CLASSES[variant],
        GLOW_CLASSES[glow],
        specularTop && "glass-specular-top",
        refractionBorder && "glass-refraction-border",
        refractionBorder && useBrightBorder && "glass-refraction-border-bright",
        className
      )}
      {...rest}
    >
      {children}
    </Component>
  );
}
