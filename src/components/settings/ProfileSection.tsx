"use client";

import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Briefcase,
  Camera,
  Check,
  LogOut,
  Mail,
  Save,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import {
  CHARACTER_AVATAR_PRESETS,
  CharacterAvatarSvg,
  GlassButton,
  GlassCard,
  MemberAvatar,
  normalizeAvatarPreset,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { useAuthStore, useUIStore, useWorkspaceStore } from "@/store";
import type { AvatarCategory, AvatarPresetId } from "@/types/schema";

type AvatarFilterTab = "all" | AvatarCategory;

const AVATAR_FILTER_TABS: readonly { id: AvatarFilterTab; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "boy", label: "پسر" },
  { id: "girl", label: "دختر" },
  { id: "man", label: "مرد" },
  { id: "woman", label: "زن" },
] as const;

export function ProfileSection() {
  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const updateCurrentUserProfile = useWorkspaceStore(
    (s) => s.updateCurrentUserProfile
  );
  const showToast = useUIStore((s) => s.showToast);
  const logout = useAuthStore((s) => s.logout);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatarFilter, setAvatarFilter] = useState<AvatarFilterTab>("all");
  const [name, setName] = useState(currentUser.name);
  const [roleTitle, setRoleTitle] = useState(
    currentUser.planLabel ?? currentUser.roleTitle ?? "کاربر ویژه"
  );
  const [email, setEmail] = useState(
    currentUser.email ?? "arash.rad@taskline.app"
  );

  useEffect(() => {
    setName(currentUser.name);
    setRoleTitle(currentUser.planLabel ?? currentUser.roleTitle ?? "کاربر ویژه");
    setEmail(currentUser.email ?? "arash.rad@taskline.app");
  }, [
    currentUser.name,
    currentUser.planLabel,
    currentUser.roleTitle,
    currentUser.email,
  ]);

  const activePreset: AvatarPresetId = normalizeAvatarPreset(
    currentUser.avatarPreset ?? "arash"
  );

  const visiblePresets =
    avatarFilter === "all"
      ? CHARACTER_AVATAR_PRESETS
      : CHARACTER_AVATAR_PRESETS.filter(
          (item) => item.category === avatarFilter
        );

  const handleSelectPreset = (preset: AvatarPresetId, label: string) => {
    updateCurrentUserProfile({ avatarPreset: preset, avatar: undefined });
    showToast(`آواتار «${label}» با موفقیت انتخاب شد`);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("حجم تصویر باید کمتر از ۲ مگابایت باشد", "danger");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateCurrentUserProfile({ avatar: reader.result });
        showToast("تصویر پروفایل با موفقیت ذخیره شد");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRemoveCustomAvatar = () => {
    updateCurrentUserProfile({ avatar: undefined, avatarPreset: "arash" });
    showToast("تصویر سفارشی حذف شد", "info");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateCurrentUserProfile({
      name: name.trim(),
      planLabel: roleTitle.trim() || "کاربر ویژه",
      roleTitle: roleTitle.trim() || "کاربر ویژه",
      email: email.trim(),
    });
    showToast("تغییرات با موفقیت ذخیره شد");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Avatar Picker & Upload Card */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 border-b border-white/12 pb-3.5">
          <h3 className="text-base font-extrabold text-white">
            تصویر پروفایل و آواتار
          </h3>
          <p className="mt-0.5 text-xs text-white/60">
            تغییرات بلافاصله در سایدبار، هدر موبایل و کارت‌های تیمی همگام می‌شوند.
          </p>
        </div>

        {/* Top Upload Row */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <MemberAvatar user={currentUser} size="xl" showPresence />
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <GlassButton
                  variant="glass"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[40px] rounded-xl px-3.5"
                >
                  <Camera className="h-3.5 w-3.5 text-cyan-200" />
                  <span>آپلود تصویر دلخواه</span>
                </GlassButton>

                {currentUser.avatar && (
                  <button
                    type="button"
                    onClick={handleRemoveCustomAvatar}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-xl border border-rose-300/35 bg-rose-500/15 px-3 text-xs font-semibold text-rose-200 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>حذف</span>
                  </button>
                )}
              </div>
              <span className="text-[11px] text-white/55">
                فرمت‌های PNG، JPG یا WebP (حداکثر ۲ مگابایت)
              </span>
            </div>
          </div>
        </div>

        {/* Category Filter Pills ("همه | پسر | دختر | مرد | زن") */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5">
          <span className="text-xs font-semibold text-white/80">
            یا انتخاب از مجموعه شخصیت‌های آماده:
          </span>

          <div
            role="tablist"
            aria-label="فیلتر دسته‌بندی آواتارها"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {AVATAR_FILTER_TABS.map((tab) => {
              const active = avatarFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setAvatarFilter(tab.id)}
                  className={cn(
                    "min-h-[34px] shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-bold transition-all active:scale-95",
                    active
                      ? "glass-segmented-active border-white/75 text-[#141d38]"
                      : "border-white/16 bg-white/[0.07] text-white/75 hover:border-white/32 hover:bg-white/14 hover:text-white"
                  )}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive 3- or 4-Column Character Avatar Grid */}
        <motion.div
          layout
          className="mt-3.5 grid grid-cols-3 gap-2.5 sm:grid-cols-4"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visiblePresets.map((preset) => {
              const isSelected =
                !currentUser.avatar && activePreset === preset.id;
              return (
                <motion.button
                  key={preset.id}
                  layout
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.18 }}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id, preset.name)}
                  aria-pressed={isSelected}
                  className={cn(
                    "group relative flex cursor-pointer flex-col items-center gap-1.5 rounded-2xl border p-2.5 text-center transition-all active:scale-95 sm:p-3",
                    isSelected
                      ? "border-cyan-200/80 bg-cyan-300/18 shadow-[0_0_20px_-4px_rgba(103,232,249,0.45),inset_0_1px_0_rgba(255,255,255,0.4)]"
                      : "border-white/14 bg-white/[0.05] hover:border-white/35 hover:bg-white/11"
                  )}
                >
                  <div className="relative h-14 w-14 overflow-hidden rounded-full border-2 border-white/55 shadow-[0_6px_16px_rgba(15,23,42,0.35)] transition-transform duration-200 group-hover:scale-105">
                    <CharacterAvatarSvg
                      preset={preset.id}
                      initials={currentUser.initials ?? "آر"}
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-white">
                      {preset.name}
                    </p>
                    <p className="mt-0.5 hidden truncate text-[10px] text-white/55 sm:block">
                      {preset.roleHint}
                    </p>
                  </div>

                  {isSelected && (
                    <span className="absolute top-2 left-2 flex h-5 w-5 items-center justify-center rounded-full border border-white/80 bg-cyan-300 text-[#0f172a] shadow-[0_0_10px_rgba(103,232,249,0.85)]">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </GlassCard>

      {/* Account Fields Card */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 border-b border-white/12 pb-3.5">
          <h3 className="text-base font-extrabold text-white">
            مشخصات حساب کاربری
          </h3>
          <p className="mt-0.5 text-xs text-white/60">
            نام و نقش نمایشی شما در هدر داشبورد و فضاهای تیمی نمایش داده می‌شود.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-name-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
              >
                <UserIcon className="h-3.5 w-3.5 text-cyan-200" />
                <span>نام کامل</span>
              </label>
              <input
                id="profile-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (e.target.value.trim()) {
                    updateCurrentUserProfile({ name: e.target.value });
                  }
                }}
                placeholder="آرش راد"
                className="h-11 rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/40 focus:border-cyan-300/60 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:text-sm"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="profile-role-input"
                className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
              >
                <Briefcase className="h-3.5 w-3.5 text-purple-200" />
                <span>عنوان شغلی / نقش</span>
              </label>
              <input
                id="profile-role-input"
                type="text"
                value={roleTitle}
                onChange={(e) => {
                  setRoleTitle(e.target.value);
                  updateCurrentUserProfile({
                    planLabel: e.target.value || "کاربر ویژه",
                    roleTitle: e.target.value || "کاربر ویژه",
                  });
                }}
                placeholder="مدیر محصول یا کاربر ویژه"
                className="h-11 rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/40 focus:border-cyan-300/60 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-email-input"
              className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
            >
              <Mail className="h-3.5 w-3.5 text-emerald-200" />
              <span>ایمیل</span>
            </label>
            <input
              id="profile-email-input"
              type="email"
              dir="ltr"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="arash.rad@taskline.app"
              className="h-11 rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/40 focus:border-cyan-300/60 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:text-sm"
            />
          </div>

          <div className="mt-1 flex justify-start">
            <GlassButton
              type="submit"
              variant="glow"
              size="md"
              className="h-11 rounded-xl px-5 font-bold"
            >
              <Save className="h-4 w-4" />
              <span>ذخیره تغییرات پروفایل</span>
            </GlassButton>
          </div>
        </form>
      </GlassCard>

      {/* Account Session & Logout Card */}
      <GlassCard
        variant="dark"
        className="border-rose-300/24 bg-rose-950/20 p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-extrabold text-white">
              خروج از حساب کاربری
            </h3>
            <p className="mt-0.5 text-xs text-white/65">
              اطلاعات کارها و تیم شما محفوظ می‌ماند؛ می‌توانید با حساب دیگری وارد شوید یا عضو جدید بسازید.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              logout();
              showToast("از حساب کاربری خارج شدید", "info");
            }}
            className="inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-xl border border-rose-300/45 bg-rose-500/22 px-4 text-xs font-extrabold text-rose-100 shadow-[0_8px_20px_-8px_rgba(244,63,94,0.45)] transition-all hover:border-rose-200/70 hover:bg-rose-500/32 active:scale-95"
          >
            <LogOut className="h-4 w-4" />
            <span>خروج از حساب</span>
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
