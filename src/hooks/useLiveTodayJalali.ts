"use client";

import { useEffect, useState } from "react";
import {
  getTodayJalali,
  isSameJalaliDate,
  type JalaliDate,
} from "@/lib/jalali";

/**
 * Reactive Single Source of Truth for the user's real live Persian (Jalali) date.
 * Automatically stays in sync if the app remains open past midnight.
 */
export function useLiveTodayJalali(): JalaliDate {
  const [today, setToday] = useState<JalaliDate>(() => getTodayJalali());

  useEffect(() => {
    const syncToday = () => {
      const next = getTodayJalali();
      setToday((prev) => (isSameJalaliDate(prev, next) ? prev : next));
    };

    syncToday();
    const interval = window.setInterval(syncToday, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return today;
}
