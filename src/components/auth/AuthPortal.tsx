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
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Camera,
  Check,
  Eye,
  EyeOff,
  Lock,
  LogIn,
  Mail,
  Sparkles,
  Trash2,
  User as UserIcon,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  CHARACTER_AVATAR_PRESETS,
  CharacterAvatarSvg,
  GlassButton,
  GlassPanel,
  GlassSegmentedControl,
  GlassToggle,
  MemberAvatar,
  TaskLineLogo,
  type SegmentedOption,
} from "@/components/ui";
import { SEED_USERS } from "@/data/seed";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import { useAuthStore, useUIStore, useWorkspaceStore } from "@/store";
import type { AvatarCategory, AvatarPresetId, User } from "@/types/schema";

type AuthTab = "login" | "signup";
type AvatarFilterTab = "all" | AvatarCategory;

const AUTH_TAB_OPTIONS: readonly SegmentedOption<AuthTab>[] = [
  { value: "login", label: "ورود به حساب" },
  { value: "signup", label: "ساخت حساب جدید" },
] as const;

const AVATAR_FILTER_TABS: readonly { id: AvatarFilterTab; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "boy", label: "پسر" },
  { id: "girl", label: "دختر" },
  { id: "man", label: "مرد" },
  { id: "woman", label: "زن" },
] as const;

const ROLE_PRESET_CHIPS = [
  "طراح رابط کاربری",
  "برنامه‌نویس",
  "مدیر پروژه",
  "مدیر محصول",
  "مارکتینگ",
] as const;

interface AuthPortalProps {
  onAuthenticated?: () => void;
}

export function AuthPortal({ onAuthenticated }: AuthPortalProps) {
  const pendingInvite = useAuthStore((s) => s.pendingInvite);
  const rememberMeStored = useAuthStore((s) => s.rememberMe);
  const setPendingInvite = useAuthStore((s) => s.setPendingInvite);
  const loginWithCredentials = useAuthStore((s) => s.loginWithCredentials);
  const loginDemoUser = useAuthStore((s) => s.loginDemoUser);
  const registerAccount = useAuthStore((s) => s.registerAccount);

  const usersById = useWorkspaceStore((s) => s.usersById);
  const showToast = useUIStore((s) => s.showToast);

  const [tab, setTab] = useState<AuthTab>(pendingInvite ? "signup" : "login");
  const [signupStep, setSignupStep] = useState<1 | 2>(1);

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(rememberMeStored);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Signup wizard state
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showSignupPassword, setShowSignupPassword] = useState(false);
  const [roleTitle, setRoleTitle] = useState("");
  const [selectedPreset, setSelectedPreset] = useState<AvatarPresetId>("sara");
  const [customAvatar, setCustomAvatar] = useState<string | undefined>(
    undefined
  );
  const [avatarFilter, setAvatarFilter] = useState<AvatarFilterTab>("all");
  const [signupError, setSignupError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Switch to Sign-Up smoothly whenever a fresh invite banner arrives
  useEffect(() => {
    if (pendingInvite) {
      setTab("signup");
      setSignupStep(1);
    }
  }, [pendingInvite]);

  const inviterPreviewUser: User | undefined = pendingInvite
    ? (pendingInvite.inviterId ? usersById[pendingInvite.inviterId] : undefined) ?? {
        id: "inviter_preview",
        name: pendingInvite.inviterName,
        role: "owner",
        avatarPreset: pendingInvite.inviterAvatarPreset ?? "arash",
        presence: "online",
      }
    : undefined;

  const demoUser = usersById.usr_arash ?? SEED_USERS.usr_arash;

  const visiblePresets =
    avatarFilter === "all"
      ? CHARACTER_AVATAR_PRESETS
      : CHARACTER_AVATAR_PRESETS.filter((p) => p.category === avatarFilter);

  const previewNewUser: User = {
    id: "preview_new",
    name: fullName.trim() || "کاربر جدید",
    role: "member",
    roleTitle: roleTitle.trim() || "عضو تسک‌لاین",
    avatarPreset: selectedPreset,
    avatar: customAvatar,
    initials: (fullName.trim() || "ک").slice(0, 2),
    presence: "online",
  };

  const finishAuthSuccess = (
    userName: string,
    joinedTeamName?: string
  ) => {
    if (joinedTeamName) {
      showToast(
        `خوش آمدید ${userName}! با موفقیت به «${joinedTeamName}» پیوستید 🎉`,
        "success"
      );
    } else {
      showToast(`خوش آمدید ${userName}!`, "success");
    }
    onAuthenticated?.();
  };

  const handleLoginSubmit = (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);

    if (!loginIdentifier.trim()) {
      setLoginError("لطفاً ایمیل یا نام کاربری خود را وارد کنید.");
      return;
    }
    if (!loginPassword.trim()) {
      setLoginError("لطفاً رمز عبور خود را وارد کنید.");
      return;
    }

    const res = loginWithCredentials({
      identifier: loginIdentifier,
      password: loginPassword,
      rememberMe,
    });

    if (!res.ok) {
      setLoginError(res.error ?? "خطا در ورود به حساب کاربری.");
      return;
    }

    finishAuthSuccess(
      res.user?.name ?? "کاربر",
      res.joinedWorkspace?.name
    );
  };

  const handleQuickDemoLogin = () => {
    setLoginError(null);
    const res = loginDemoUser();
    if (res.ok) {
      finishAuthSuccess(
        res.user?.name ?? "آرش راد",
        res.joinedWorkspace?.name
      );
    }
  };

  const handleSignupStep1Next = (e: FormEvent) => {
    e.preventDefault();
    setSignupError(null);

    if (!fullName.trim()) {
      setSignupError("لطفاً نام کامل خود را وارد کنید.");
      return;
    }
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setSignupError("لطفاً یک آدرس ایمیل معتبر وارد کنید (مثلاً name@company.ir).");
      return;
    }
    if (password.trim().length < 4) {
      setSignupError("رمز عبور باید حداقل ۴ کاراکتر باشد.");
      return;
    }

    setSignupStep(2);
  };

  const handleSignupComplete = () => {
    setSignupError(null);
    const res = registerAccount({
      name: fullName,
      email,
      password,
      roleTitle: roleTitle.trim() || "عضو تیم",
      avatarPreset: selectedPreset,
      avatar: customAvatar,
      rememberMe: true,
    });

    if (!res.ok) {
      setSignupError(res.error ?? "خطا در ساخت حساب کاربری.");
      setSignupStep(1);
      return;
    }

    finishAuthSuccess(
      res.user?.name ?? fullName.trim(),
      res.joinedWorkspace?.name
    );
  };

  const handleUploadAvatar = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setSignupError("حجم تصویر انتخابی باید کمتر از ۲ مگابایت باشد.");
      return;
    }
    setSignupError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setCustomAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  return (
    <div className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center p-0 sm:p-5 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -14, scale: 0.98 }}
        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="w-full sm:max-w-[520px]"
      >
        <GlassPanel
          variant="sidebar"
          glow="iridescent"
          specularTop
          refractionBorder
          brightRefraction
          className="relative flex min-h-[100dvh] w-full flex-col justify-center overflow-hidden rounded-none bg-[#151e3c]/74 px-5 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))] shadow-[0_36px_100px_-16px_rgba(4,8,24,0.82)] backdrop-blur-2xl sm:min-h-0 sm:rounded-[30px] sm:p-7"
        >
          {/* Subtle futuristic edge prism glints */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-px right-1/4 h-[2px] w-32 rounded-full bg-gradient-to-r from-transparent via-cyan-200/90 to-transparent blur-[0.5px]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-16 -left-px h-28 w-[2px] rounded-full bg-gradient-to-b from-transparent via-purple-300/80 to-transparent blur-[0.5px]"
          />

          {/* Brand Emblem Header */}
          <div className="mb-5 flex flex-col items-center text-center">
            <div className="relative mb-3.5 flex items-center justify-center">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-3 rounded-full bg-gradient-to-tr from-cyan-400/35 via-indigo-500/30 to-purple-500/35 blur-xl"
              />
              <TaskLineLogo variant="appIcon" size={76} />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(15,23,42,0.35)]">
              تسک‌لاین
            </h1>
            <p className="mt-1 text-xs font-medium text-white/68">
              فضای شیشه‌ای مدیریت هوشمند کارها و همکاری تیمی
            </p>
          </div>

          {/* Conditional Glowing Team Invite Banner */}
          <AnimatePresence initial={false}>
            {pendingInvite && (
              <motion.div
                key="invite-banner"
                initial={{ opacity: 0, y: -10, height: 0 }}
                animate={{ opacity: 1, y: 0, height: "auto" }}
                exit={{ opacity: 0, y: -8, height: 0 }}
                transition={{ duration: 0.24 }}
                className="mb-5 overflow-hidden"
              >
                <div className="relative rounded-2xl border border-cyan-200/55 bg-gradient-to-l from-cyan-400/22 via-sky-400/16 to-purple-500/26 p-3.5 shadow-[0_12px_32px_-10px_rgba(103,232,249,0.45),inset_0_1px_0_rgba(255,255,255,0.45)] backdrop-blur-xl">
                  <button
                    type="button"
                    onClick={() => setPendingInvite(null)}
                    aria-label="بستن دعوت‌نامه"
                    className="absolute top-2.5 left-2.5 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-white/18 bg-white/10 text-white/75 transition-colors hover:bg-white/22 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>

                  <div className="flex items-start gap-3 pl-7">
                    <MemberAvatar
                      user={inviterPreviewUser}
                      size="lg"
                      showPresence
                    />
                    <div className="min-w-0 flex-1">
                      <span className="inline-flex items-center gap-1 rounded-full border border-cyan-200/45 bg-cyan-300/20 px-2 py-0.5 text-[10px] font-bold text-cyan-100">
                        <UserPlus className="h-3 w-3" />
                        <span>دعوت‌نامه اختصاصی تیم</span>
                      </span>

                      <p className="mt-1.5 text-xs font-extrabold leading-relaxed text-white sm:text-[13px]">
                        {pendingInvite.inviterName} شما را به گروه «
                        <span className="text-cyan-200">
                          {pendingInvite.teamName}
                        </span>
                        » دعوت کرده است
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-1.5">
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/12 px-2.5 py-0.5 text-[10px] font-bold text-white/90">
                          <Users className="h-3 w-3 text-cyan-200" />
                          <span>
                            {toPersianDigits(pendingInvite.memberCount)} عضو فعال
                          </span>
                        </span>
                        <span
                          dir="ltr"
                          className="rounded-full border border-white/16 bg-black/22 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cyan-100/90"
                        >
                          {pendingInvite.code}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Glass Segmented Mode Switcher ("ورود به حساب" | "ساخت حساب جدید") */}
          <div className="mb-5">
            <GlassSegmentedControl
              options={AUTH_TAB_OPTIONS}
              value={tab}
              onChange={(next) => {
                setTab(next);
                setLoginError(null);
                setSignupError(null);
              }}
              ariaLabel="انتخاب حالت ورود یا ثبت‌نام"
            />
          </div>

          {/* Animated Tab Content */}
          <AnimatePresence mode="wait" initial={false}>
            {tab === "login" ? (
              <motion.form
                key="login-tab"
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -14 }}
                transition={{ duration: 0.2 }}
                onSubmit={handleLoginSubmit}
                noValidate
                className="flex flex-col gap-4"
              >
                {loginError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-rose-300/45 bg-rose-500/18 px-3.5 py-2.5 text-xs font-medium text-rose-100 backdrop-blur-md"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-200" />
                    <span>{loginError}</span>
                  </div>
                )}

                {/* Email / Username */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-login-identifier"
                    className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
                  >
                    <Mail className="h-3.5 w-3.5 text-cyan-200" />
                    <span>ایمیل یا نام کاربری</span>
                  </label>
                  <input
                    id="auth-login-identifier"
                    type="text"
                    dir="ltr"
                    autoComplete="username"
                    value={loginIdentifier}
                    onChange={(e) => {
                      setLoginIdentifier(e.target.value);
                      if (loginError) setLoginError(null);
                    }}
                    placeholder="arash.rad@taskline.app"
                    className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/40 backdrop-blur-md transition-all focus:border-cyan-300/65 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:h-11 md:text-sm"
                  />
                </div>

                {/* Password with Eye Toggle */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="auth-login-password"
                    className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
                  >
                    <Lock className="h-3.5 w-3.5 text-purple-200" />
                    <span>رمز عبور</span>
                  </label>
                  <div className="relative">
                    <input
                      id="auth-login-password"
                      type={showLoginPassword ? "text" : "password"}
                      dir="ltr"
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (loginError) setLoginError(null);
                      }}
                      placeholder="••••••"
                      className="h-12 w-full rounded-xl border border-white/20 bg-white/10 pr-3.5 pl-12 text-base text-white placeholder:text-white/40 backdrop-blur-md transition-all focus:border-cyan-300/65 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:h-11 md:text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={
                        showLoginPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
                      }
                      className="absolute top-1/2 left-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-white/65 transition-colors hover:bg-white/12 hover:text-white"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Remember Me Glass Toggle */}
                <div className="flex items-center justify-between rounded-xl border border-white/14 bg-white/[0.05] px-3.5 py-2.5">
                  <span className="text-xs font-semibold text-white/85">
                    مرا به خاطر بسپار
                  </span>
                  <GlassToggle
                    checked={rememberMe}
                    onChange={() => setRememberMe((prev) => !prev)}
                    ariaLabel="مرا به خاطر بسپار"
                  />
                </div>

                {/* Primary Submit CTA */}
                <GlassButton
                  type="submit"
                  variant="primary"
                  size="lg"
                  className="mt-1 h-12 w-full rounded-2xl text-sm font-extrabold"
                >
                  <LogIn className="h-4.5 w-4.5" />
                  <span>
                    {pendingInvite
                      ? `ورود و پیوستن به «${pendingInvite.teamName}»`
                      : "ورود به تسک‌لاین"}
                  </span>
                </GlassButton>

                {/* Divider */}
                <div className="relative my-1 flex items-center justify-center">
                  <span className="h-px flex-1 bg-white/14" />
                  <span className="px-3 text-[11px] font-medium text-white/50">
                    یا دسترسی فوری برای تست
                  </span>
                  <span className="h-px flex-1 bg-white/14" />
                </div>

                {/* One-Click Demo Login ("ورود سریع دمو (آرش راد)") */}
                <button
                  type="button"
                  onClick={handleQuickDemoLogin}
                  className="group flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl border border-cyan-200/38 bg-gradient-to-l from-cyan-300/14 via-white/[0.07] to-purple-400/16 px-3.5 py-2 text-right transition-all hover:border-cyan-200/70 hover:bg-white/14 active:scale-[0.99]"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <MemberAvatar user={demoUser} size="sm" showPresence />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-white">
                        ورود سریع دمو (آرش راد)
                      </p>
                      <p className="truncate text-[10.5px] text-white/60">
                        ورود آنی بدون نیاز به رمز عبور
                      </p>
                    </div>
                  </div>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-cyan-200 transition-transform group-hover:-translate-x-0.5">
                    <ArrowLeft className="h-4 w-4" />
                  </span>
                </button>
              </motion.form>
            ) : (
              <motion.div
                key="signup-tab"
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 14 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col gap-4"
              >
                {/* 2-Step Onboarding Progress Strip */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSignupStep(1)}
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-right transition-all",
                      signupStep === 1
                        ? "border-cyan-200/60 bg-cyan-300/18 text-white"
                        : "border-emerald-300/35 bg-emerald-400/12 text-emerald-100"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold",
                        signupStep === 1
                          ? "bg-cyan-300 text-[#0f172a]"
                          : "bg-emerald-300 text-[#0f172a]"
                      )}
                    >
                      {signupStep > 1 ? (
                        <Check className="h-3 w-3 stroke-[3]" />
                      ) : (
                        toPersianDigits(1)
                      )}
                    </span>
                    <span className="truncate text-[11px] font-bold">
                      اطلاعات حساب
                    </span>
                  </button>

                  <div
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2 text-right transition-all",
                      signupStep === 2
                        ? "border-cyan-200/60 bg-cyan-300/18 text-white"
                        : "border-white/14 bg-white/[0.05] text-white/55"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-extrabold",
                        signupStep === 2
                          ? "bg-cyan-300 text-[#0f172a]"
                          : "bg-white/15 text-white/70"
                      )}
                    >
                      {toPersianDigits(2)}
                    </span>
                    <span className="truncate text-[11px] font-bold">
                      انتخاب آواتار
                    </span>
                  </div>
                </div>

                {signupError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 rounded-2xl border border-rose-300/45 bg-rose-500/18 px-3.5 py-2.5 text-xs font-medium text-rose-100 backdrop-blur-md"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-200" />
                    <span>{signupError}</span>
                  </div>
                )}

                <AnimatePresence mode="wait" initial={false}>
                  {signupStep === 1 ? (
                    <motion.form
                      key="signup-step-1"
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={{ duration: 0.2 }}
                      onSubmit={handleSignupStep1Next}
                      noValidate
                      className="flex flex-col gap-3.5"
                    >
                      {/* Full Name */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="auth-signup-name"
                          className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
                        >
                          <UserIcon className="h-3.5 w-3.5 text-cyan-200" />
                          <span>
                            نام کامل <span className="text-rose-300">*</span>
                          </span>
                        </label>
                        <input
                          id="auth-signup-name"
                          type="text"
                          value={fullName}
                          onChange={(e) => {
                            setFullName(e.target.value);
                            if (signupError) setSignupError(null);
                          }}
                          placeholder="مثلاً: سارا محمدی"
                          className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/40 focus:border-cyan-300/65 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:h-11 md:text-sm"
                        />
                      </div>

                      {/* Email */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="auth-signup-email"
                          className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
                        >
                          <Mail className="h-3.5 w-3.5 text-emerald-200" />
                          <span>
                            ایمیل <span className="text-rose-300">*</span>
                          </span>
                        </label>
                        <input
                          id="auth-signup-email"
                          type="email"
                          dir="ltr"
                          autoComplete="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (signupError) setSignupError(null);
                          }}
                          placeholder="sara@company.ir"
                          className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/40 focus:border-cyan-300/65 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:h-11 md:text-sm"
                        />
                      </div>

                      {/* Password */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="auth-signup-password"
                          className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
                        >
                          <Lock className="h-3.5 w-3.5 text-purple-200" />
                          <span>
                            رمز عبور <span className="text-rose-300">*</span>
                          </span>
                        </label>
                        <div className="relative">
                          <input
                            id="auth-signup-password"
                            type={showSignupPassword ? "text" : "password"}
                            dir="ltr"
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              if (signupError) setSignupError(null);
                            }}
                            placeholder="حداقل ۴ کاراکتر"
                            className="h-12 w-full rounded-xl border border-white/20 bg-white/10 pr-3.5 pl-12 text-base text-white placeholder:text-white/40 focus:border-cyan-300/65 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:h-11 md:text-sm"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowSignupPassword((prev) => !prev)
                            }
                            aria-label={
                              showSignupPassword
                                ? "مخفی کردن رمز عبور"
                                : "نمایش رمز عبور"
                            }
                            className="absolute top-1/2 left-1.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-white/65 transition-colors hover:bg-white/12 hover:text-white"
                          >
                            {showSignupPassword ? (
                              <EyeOff className="h-4 w-4" />
                            ) : (
                              <Eye className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Role / Title + Quick Role Chips */}
                      <div className="flex flex-col gap-1.5">
                        <label
                          htmlFor="auth-signup-role"
                          className="flex items-center gap-1.5 text-xs font-semibold text-white/85"
                        >
                          <Briefcase className="h-3.5 w-3.5 text-amber-200" />
                          <span>عنوان شغلی / نقش</span>
                        </label>
                        <input
                          id="auth-signup-role"
                          type="text"
                          value={roleTitle}
                          onChange={(e) => setRoleTitle(e.target.value)}
                          placeholder="مثلاً: طراح، برنامه‌نویس، مدیر پروژه"
                          className="h-12 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/40 focus:border-cyan-300/65 focus:bg-white/14 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:h-11 md:text-sm"
                        />
                        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pt-1 pb-0.5">
                          {ROLE_PRESET_CHIPS.map((chip) => {
                            const active = roleTitle === chip;
                            return (
                              <button
                                key={chip}
                                type="button"
                                onClick={() => setRoleTitle(chip)}
                                className={cn(
                                  "shrink-0 cursor-pointer rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition-all active:scale-95",
                                  active
                                    ? "border-cyan-200/75 bg-cyan-300/22 text-white"
                                    : "border-white/14 bg-white/[0.06] text-white/70 hover:bg-white/14 hover:text-white"
                                )}
                              >
                                {chip}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <GlassButton
                        type="submit"
                        variant="primary"
                        size="lg"
                        className="mt-1 h-12 w-full rounded-2xl text-sm font-extrabold"
                      >
                        <span>ادامه و انتخاب آواتار</span>
                        <ArrowLeft className="h-4.5 w-4.5" />
                      </GlassButton>
                    </motion.form>
                  ) : (
                    <motion.div
                      key="signup-step-2"
                      initial={{ opacity: 0, x: -14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 14 }}
                      transition={{ duration: 0.2 }}
                      className="flex flex-col gap-3.5"
                    >
                      {/* Live Profile Preview + Upload Custom Photo */}
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/18 bg-white/[0.06] p-3">
                        <div className="flex min-w-0 items-center gap-3">
                          <MemberAvatar
                            user={previewNewUser}
                            size="lg"
                            showPresence
                          />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold text-white">
                              {previewNewUser.name}
                            </p>
                            <p className="truncate text-[11px] text-cyan-100/80">
                              {previewNewUser.roleTitle}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleUploadAvatar}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/22 bg-white/10 px-3 text-[11px] font-bold text-white transition-colors hover:bg-white/18"
                          >
                            <Camera className="h-3.5 w-3.5 text-cyan-200" />
                            <span>آپلود عکس</span>
                          </button>
                          {customAvatar && (
                            <button
                              type="button"
                              onClick={() => setCustomAvatar(undefined)}
                              aria-label="حذف تصویر سفارشی"
                              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-rose-300/35 bg-rose-500/18 text-rose-200 hover:bg-rose-500/28"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Character Category Filter Pills */}
                      <div
                        role="tablist"
                        aria-label="فیلتر شخصیت‌های آواتار"
                        className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5"
                      >
                        {AVATAR_FILTER_TABS.map((cat) => {
                          const active = avatarFilter === cat.id;
                          return (
                            <button
                              key={cat.id}
                              type="button"
                              role="tab"
                              aria-selected={active}
                              onClick={() => setAvatarFilter(cat.id)}
                              className={cn(
                                "min-h-[34px] shrink-0 cursor-pointer rounded-full border px-3.5 text-xs font-bold transition-all active:scale-95",
                                active
                                  ? "glass-segmented-active border-white/75 text-[#141d38]"
                                  : "border-white/16 bg-white/[0.07] text-white/75 hover:bg-white/14 hover:text-white"
                              )}
                            >
                              {cat.label}
                            </button>
                          );
                        })}
                      </div>

                      {/* 12 Character Avatar Grid */}
                      <div className="no-scrollbar grid max-h-[250px] grid-cols-3 gap-2 overflow-y-auto pl-0.5 sm:grid-cols-4">
                        {visiblePresets.map((preset) => {
                          const isSelected =
                            !customAvatar && selectedPreset === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                setCustomAvatar(undefined);
                                setSelectedPreset(preset.id);
                              }}
                              aria-pressed={isSelected}
                              className={cn(
                                "group relative flex cursor-pointer flex-col items-center gap-1 rounded-2xl border p-2 text-center transition-all active:scale-95",
                                isSelected
                                  ? "border-cyan-200/85 bg-cyan-300/20 shadow-[0_0_18px_-4px_rgba(103,232,249,0.5)]"
                                  : "border-white/14 bg-white/[0.05] hover:border-white/35 hover:bg-white/12"
                              )}
                            >
                              <div className="h-12 w-12 overflow-hidden rounded-full border-2 border-white/55 shadow-md transition-transform group-hover:scale-105">
                                <CharacterAvatarSvg
                                  preset={preset.id}
                                  initials={previewNewUser.initials}
                                />
                              </div>
                              <span className="truncate text-[11px] font-bold text-white">
                                {preset.name}
                              </span>
                              {isSelected && (
                                <span className="absolute top-1.5 left-1.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-white/80 bg-cyan-300 text-[#0f172a]">
                                  <Check className="h-2.5 w-2.5 stroke-[3]" />
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {/* Step 2 Action Buttons */}
                      <div className="mt-1 flex items-center gap-2.5">
                        <GlassButton
                          type="button"
                          variant="glass"
                          size="lg"
                          onClick={() => setSignupStep(1)}
                          className="h-12 shrink-0 rounded-2xl px-4 text-xs font-bold"
                        >
                          <ArrowRight className="h-4 w-4" />
                          <span>مرحله قبل</span>
                        </GlassButton>

                        <GlassButton
                          type="button"
                          variant="primary"
                          size="lg"
                          onClick={handleSignupComplete}
                          className="h-12 flex-1 rounded-2xl text-sm font-extrabold"
                        >
                          <Sparkles className="h-4 w-4" />
                          <span>
                            {pendingInvite
                              ? `پیوستن به «${pendingInvite.teamName}»`
                              : "تکمیل ثبت‌نام و ورود"}
                          </span>
                        </GlassButton>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </GlassPanel>
      </motion.div>
    </div>
  );
}
