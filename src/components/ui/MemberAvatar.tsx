"use client";

import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import type { AvatarPresetId, User } from "@/types/schema";
import {
  CharacterAvatarSvg,
  normalizeAvatarPreset,
} from "./CharacterAvatars";

const DEFAULT_PRESET_BY_USER_ID: Record<string, AvatarPresetId> = {
  usr_arash: "arash",
  usr_sara: "sara",
  usr_nima: "farhad",
  usr_amir: "amir",
  usr_mahsa: "maryam",
};

export interface MemberAvatarProps {
  user?: User;
  size?: "xs" | "sm" | "md" | "lg" | "xl";
  showPresence?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  xs: "h-5 w-5 text-[9px]",
  sm: "h-6 w-6 text-[10px]",
  md: "h-8 w-8 text-xs",
  lg: "h-11 w-11 text-sm",
  xl: "h-16 w-16 text-lg",
} as const;

export function MemberAvatar({
  user,
  size = "sm",
  showPresence = false,
  className,
}: MemberAvatarProps) {
  const initials =
    user?.initials ?? (user?.name ? user.name.trim().slice(0, 2) : "ک");

  const resolvedPreset: AvatarPresetId = user?.avatarPreset
    ? normalizeAvatarPreset(user.avatarPreset)
    : (user?.id ? DEFAULT_PRESET_BY_USER_ID[user.id] : undefined) ?? "arash";

  const hasUploadedImage = Boolean(user?.avatar);

  return (
    <div
      title={
        user
          ? `${user.name}${user.roleTitle ? ` • ${user.roleTitle}` : ""}`
          : ""
      }
      className={cn("relative inline-flex shrink-0", className)}
    >
      <div
        className={cn(
          "flex items-center justify-center overflow-hidden rounded-full border border-white/60 shadow-[0_4px_12px_rgba(15,23,42,0.3)]",
          SIZE_CLASSES[size]
        )}
      >
        {hasUploadedImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user!.avatar}
            alt={user?.name ?? "آواتار"}
            className="h-full w-full object-cover"
          />
        ) : (
          <CharacterAvatarSvg preset={resolvedPreset} initials={initials} />
        )}
      </div>

      {showPresence && (
        <span
          className={cn(
            "absolute bottom-0 left-0 rounded-full border-2 border-[#212b46]",
            size === "xl"
              ? "h-4 w-4"
              : size === "lg"
                ? "h-3 w-3"
                : "h-2.5 w-2.5",
            user?.presence === "offline"
              ? "bg-slate-400/70 shadow-none"
              : user?.presence === "busy"
                ? "bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.9)]"
                : user?.presence === "away"
                  ? "bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.8)]"
                  : "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]"
          )}
        />
      )}
    </div>
  );
}

export interface AvatarStackProps {
  users: User[];
  max?: number;
  size?: "xs" | "sm";
  className?: string;
}

export function AvatarStack({
  users,
  max = 3,
  size = "xs",
  className,
}: AvatarStackProps) {
  const uniqueUsers = users.filter(
    (user, idx, arr) => arr.findIndex((u) => u.id === user.id) === idx
  );
  const visible = uniqueUsers.slice(0, max);
  const overflow = uniqueUsers.length - visible.length;

  return (
    <div
      className={cn(
        "flex items-center -space-x-1.5 space-x-reverse",
        className
      )}
    >
      {visible.map((user) => (
        <MemberAvatar
          key={user.id}
          user={user}
          size={size}
          className="rounded-full ring-2 ring-[#1c2644]"
        />
      ))}
      {overflow > 0 && (
        <span
          className={cn(
            "inline-flex items-center justify-center rounded-full border border-white/35 bg-white/18 font-bold text-white ring-2 ring-[#1c2644] backdrop-blur-md",
            size === "xs" ? "h-5 w-5 text-[9px]" : "h-6 w-6 text-[10px]"
          )}
        >
          +{toPersianDigits(overflow)}
        </span>
      )}
    </div>
  );
}
