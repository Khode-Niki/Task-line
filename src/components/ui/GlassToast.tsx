"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { useUIStore } from "@/store";

export function GlassToast() {
  const toast = useUIStore((s) => s.toast);
  const dismissToast = useUIStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      dismissToast();
    }, 3000);
    return () => clearTimeout(timer);
  }, [toast, dismissToast]);

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex justify-center px-4 md:bottom-5"
    >
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 28 }}
            className={cn(
              "glass-refraction-border glass-refraction-border-bright pointer-events-auto flex items-center gap-2.5 rounded-2xl px-4 py-2.5 text-xs font-bold text-white shadow-[0_20px_50px_-10px_rgba(6,10,24,0.8)] backdrop-blur-2xl",
              toast.tone === "danger"
                ? "bg-rose-950/88"
                : toast.tone === "info"
                  ? "bg-indigo-950/88"
                  : "bg-[#15223e]/90"
            )}
          >
            {toast.tone === "danger" ? (
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-300" />
            ) : toast.tone === "info" ? (
              <Info className="h-4 w-4 shrink-0 text-cyan-200" />
            ) : (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
            )}
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="بستن پیام"
              className="mr-1 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full text-white/60 hover:bg-white/12 hover:text-white"
            >
              <X className="h-3 w-3" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
