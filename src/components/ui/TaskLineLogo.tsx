"use client";

import { cn } from "@/lib/cn";

export interface TaskLineLogoProps {
  /**
   * - `appIcon`: 3D frosted glassmorphic TaskLine icon tile (ideal for Auth hero, splash, and iOS badges)
   * - `mark`: Transparent cyan-to-purple TaskLine brand mark (ideal for compact headers & glass surfaces)
   */
  variant?: "appIcon" | "mark";
  size?: number;
  className?: string;
}

export function TaskLineLogo({
  variant = "appIcon",
  size = 40,
  className,
}: TaskLineLogoProps) {
  if (variant === "mark") {
    return (
      <span
        style={{ width: size, height: size }}
        className={cn(
          "relative inline-flex shrink-0 items-center justify-center",
          className
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo-mark.png"
          alt="لوگوی تسک‌لاین"
          width={size}
          height={size}
          className="h-full w-full object-contain drop-shadow-[0_0_12px_rgba(99,102,241,0.55)]"
        />
      </span>
    );
  }

  const src = size <= 96 ? "/logo-icon-192.png" : "/logo-icon-512.png";

  return (
    <span
      style={{ width: size, height: size }}
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-[24%] border border-white/35 bg-[#0e1628] shadow-[0_12px_30px_-6px_rgba(99,102,241,0.58),0_0_22px_-6px_rgba(56,189,248,0.45),inset_0_1px_1px_rgba(255,255,255,0.45)]",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt="لوگوی تسک‌لاین"
        width={size}
        height={size}
        className="h-full w-full scale-[1.04] object-cover"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-2 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent"
      />
    </span>
  );
}
