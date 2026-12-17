"use client";

import type { ReactNode } from "react";

interface WindowShellProps {
  children: ReactNode;
}

/**
 * Full-screen edge-to-edge production workspace container.
 * Renders the TaskLine sidebar and dashboard directly across the full viewport
 * without an outer fake window or browser frame.
 */
export function WindowShell({ children }: WindowShellProps) {
  return (
    <div className="relative flex min-h-[100dvh] w-full flex-1 flex-col lg:flex-row">
      {children}
    </div>
  );
}
