"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { cn } from "@/lib/cn";
import { useSettingsStore } from "@/store";
import type { MeshThemeId } from "@/types/schema";

interface AtmosphericBackgroundProps {
  children: ReactNode;
}

const THEME_CLASS: Record<MeshThemeId, string> = {
  aurora: "mesh-theme-aurora",
  ocean: "mesh-theme-ocean",
  sunset: "mesh-theme-sunset",
  monochrome: "mesh-theme-monochrome",
};

const ORB_PALETTES: Record<
  MeshThemeId,
  [string, string, string, string, string]
> = {
  aurora: [
    "bg-pink-300/45",
    "bg-cyan-300/38",
    "bg-violet-500/36",
    "bg-sky-300/38",
    "bg-fuchsia-500/20",
  ],
  ocean: [
    "bg-sky-400/38",
    "bg-teal-300/32",
    "bg-blue-700/40",
    "bg-cyan-300/30",
    "bg-indigo-500/20",
  ],
  sunset: [
    "bg-amber-300/42",
    "bg-rose-400/38",
    "bg-purple-600/40",
    "bg-orange-300/32",
    "bg-fuchsia-500/25",
  ],
  monochrome: [
    "bg-slate-200/22",
    "bg-zinc-300/18",
    "bg-slate-600/30",
    "bg-slate-400/20",
    "bg-zinc-500/15",
  ],
};

/**
 * Full-screen edge-to-edge atmospheric mesh-gradient canvas driven live
 * by the user's selected Mesh Theme, Glass Blur Intensity, UI Density,
 * and Reduced Motion preferences.
 */
export function AtmosphericBackground({
  children,
}: AtmosphericBackgroundProps) {
  const meshTheme = useSettingsStore((s) => s.meshTheme);
  const glassBlur = useSettingsStore((s) => s.glassBlur);
  const uiDensity = useSettingsStore((s) => s.uiDensity);
  const reducedMotion = useSettingsStore((s) => s.reducedMotion);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.glassBlur = glassBlur;
    root.dataset.density = uiDensity;
  }, [glassBlur, uiDensity]);

  const orbs = ORB_PALETTES[meshTheme];

  return (
    <MotionConfig reducedMotion={reducedMotion ? "always" : "user"}>
      <div
        className={cn(
          "relative min-h-[100dvh] w-full overflow-x-hidden transition-[background] duration-500",
          THEME_CLASS[meshTheme]
        )}
      >
        {/* Ambient soft aurora light blooms */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 overflow-hidden"
        >
          <div
            className={cn(
              "absolute -top-24 -left-20 h-[560px] w-[560px] rounded-full blur-[135px] transition-colors duration-500",
              orbs[0]
            )}
          />
          <div
            className={cn(
              "absolute top-[6%] left-[20%] h-[460px] w-[460px] rounded-full blur-[125px] transition-colors duration-500",
              orbs[1]
            )}
          />
          <div
            className={cn(
              "absolute top-[22%] left-[42%] h-[500px] w-[500px] rounded-full blur-[140px] transition-colors duration-500",
              orbs[2]
            )}
          />
          <div
            className={cn(
              "absolute -bottom-24 left-[12%] h-[500px] w-[560px] rounded-full blur-[130px] transition-colors duration-500",
              orbs[3]
            )}
          />
          <div className="absolute top-[18%] -right-24 h-[580px] w-[580px] rounded-full bg-slate-950/85 blur-[115px]" />
          <div
            className={cn(
              "absolute bottom-[6%] right-[10%] h-[360px] w-[360px] rounded-full blur-[120px] transition-colors duration-500",
              orbs[4]
            )}
          />
          <div className="glass-noise absolute inset-0 opacity-30" />
        </div>

        <div className="relative z-10 flex min-h-[100dvh] w-full flex-col">
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}
