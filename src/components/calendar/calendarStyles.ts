import type { CategoryColorToken, CategoryMeta } from "@/types/schema";

export const CALENDAR_PILL_BY_COLOR: Record<CategoryColorToken, string> = {
  sky: "border-sky-300/45 bg-sky-400/22 text-sky-50 hover:bg-sky-400/32",
  violet:
    "border-purple-300/45 bg-purple-400/24 text-purple-50 hover:bg-purple-400/34",
  amber:
    "border-amber-300/45 bg-amber-400/22 text-amber-50 hover:bg-amber-400/32",
  emerald:
    "border-emerald-300/45 bg-emerald-400/22 text-emerald-50 hover:bg-emerald-400/32",
  rose: "border-rose-300/45 bg-rose-400/22 text-rose-50 hover:bg-rose-400/32",
  cyan: "border-cyan-300/45 bg-cyan-400/22 text-cyan-50 hover:bg-cyan-400/32",
};

export const CALENDAR_BLOCK_BY_COLOR: Record<CategoryColorToken, string> = {
  sky: "border-sky-200/55 bg-gradient-to-br from-sky-400/34 to-indigo-500/28 text-white shadow-[0_6px_18px_-6px_rgba(56,189,248,0.45)]",
  violet:
    "border-purple-200/55 bg-gradient-to-br from-purple-400/36 to-fuchsia-500/28 text-white shadow-[0_6px_18px_-6px_rgba(192,132,252,0.45)]",
  amber:
    "border-amber-200/55 bg-gradient-to-br from-amber-400/32 to-orange-500/26 text-white shadow-[0_6px_18px_-6px_rgba(251,191,36,0.4)]",
  emerald:
    "border-emerald-200/55 bg-gradient-to-br from-emerald-400/32 to-teal-500/26 text-white shadow-[0_6px_18px_-6px_rgba(52,211,153,0.42)]",
  rose: "border-rose-200/55 bg-gradient-to-br from-rose-400/34 to-pink-500/26 text-white shadow-[0_6px_18px_-6px_rgba(251,113,133,0.45)]",
  cyan: "border-cyan-200/55 bg-gradient-to-br from-cyan-300/34 to-sky-500/28 text-white shadow-[0_6px_18px_-6px_rgba(103,232,249,0.45)]",
};

export function resolveCategoryColor(
  categoryName: string,
  categories: CategoryMeta[]
): CategoryColorToken {
  const match = categories.find((c) => c.name === categoryName);
  return match?.colorToken ?? "sky";
}
