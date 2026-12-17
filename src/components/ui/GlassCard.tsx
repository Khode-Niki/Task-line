import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { GlassPanel, type GlassGlow, type GlassVariant } from "./GlassPanel";

export interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: GlassVariant;
  glow?: GlassGlow;
  highlighted?: boolean;
  edgeGlint?: "none" | "cyan-right" | "prism-left" | "violet-top";
  children: ReactNode;
}

export function GlassCard({
  variant = "frosted",
  glow = "none",
  highlighted = false,
  edgeGlint = "none",
  className,
  children,
  ...rest
}: GlassCardProps) {
  return (
    <GlassPanel
      variant={variant}
      glow={highlighted ? "iridescent" : glow}
      specularTop
      refractionBorder
      brightRefraction={highlighted || variant === "light"}
      className={cn(
        "flex flex-col p-5 transition-all duration-300",
        highlighted && "-translate-y-0.5",
        className
      )}
      {...rest}
    >
      {/* Subtle futuristic optical edge flares matching visionOS/iOS glass */}
      {edgeGlint === "cyan-right" && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-14 -left-px h-28 w-[2px] rounded-full bg-gradient-to-b from-transparent via-cyan-300/80 to-transparent blur-[0.5px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-px left-1/4 h-[2px] w-24 rounded-full bg-gradient-to-r from-transparent via-cyan-200/90 to-transparent blur-[0.5px]"
          />
        </>
      )}

      {edgeGlint === "prism-left" && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/3 -left-px h-28 w-[2px] rounded-full bg-gradient-to-b from-transparent via-amber-200/75 via-40% to-cyan-300/75 blur-[0.6px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-px right-1/3 h-[2px] w-28 rounded-full bg-gradient-to-r from-transparent via-fuchsia-200/85 to-transparent blur-[0.6px]"
          />
        </>
      )}

      {edgeGlint === "violet-top" && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-px left-1/3 h-[2px] w-24 rounded-full bg-gradient-to-r from-transparent via-fuchsia-200/90 to-transparent blur-[0.5px]"
        />
      )}

      {children}
    </GlassPanel>
  );
}
