"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Building2,
  Check,
  Copy,
  ExternalLink,
  Link2,
  Plus,
  Save,
  Sparkles,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import {
  CHARACTER_ONLY_PRESETS,
  CharacterAvatarSvg,
  GlassButton,
  GlassCard,
  GlassSelect,
  MemberAvatar,
  normalizeAvatarPreset,
} from "@/components/ui";
import { ROLE_LABELS } from "@/data/seed";
import { cn } from "@/lib/cn";
import {
  buildTeamInviteUrl,
  createInvitePayloadFromWorkspace,
} from "@/lib/invite";
import { toPersianDigits } from "@/lib/persian";
import {
  useAuthStore,
  useCollaborationStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { AvatarPresetId, UserRole } from "@/types/schema";

const ASSIGNABLE_ROLE_OPTIONS = [
  { value: "admin" as const, label: ROLE_LABELS.admin, description: "مدیریت اعضا و تنظیمات تیم" },
  { value: "member" as const, label: ROLE_LABELS.member, description: "ساخت، ویرایش و پیگیری کارها" },
  { value: "viewer" as const, label: ROLE_LABELS.viewer, description: "مشاهده گزارش‌ها و وضعیت‌ها" },
];

export function WorkspaceTeamSection() {
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const currentUserId = useWorkspaceStore((s) => s.currentUserId);
  const setActiveWorkspace = useWorkspaceStore((s) => s.setActiveWorkspace);
  const updateWorkspaceName = useWorkspaceStore((s) => s.updateWorkspaceName);
  const inviteMemberToWorkspace = useWorkspaceStore(
    (s) => s.inviteMemberToWorkspace
  );
  const updateMemberRole = useWorkspaceStore((s) => s.updateMemberRole);
  const updateMemberAvatar = useWorkspaceStore((s) => s.updateMemberAvatar);
  const removeMemberFromWorkspace = useWorkspaceStore(
    (s) => s.removeMemberFromWorkspace
  );

  const pushNotification = useCollaborationStore((s) => s.pushNotification);
  const openWorkspaceModal = useUIStore((s) => s.openWorkspaceModal);
  const showToast = useUIStore((s) => s.showToast);
  const simulateGuestInvite = useAuthStore((s) => s.simulateGuestInvite);

  const [workspaceName, setWorkspaceName] = useState(activeWorkspace.name);
  const [inviteIdentifier, setInviteIdentifier] = useState("");
  const [inviteDisplayName, setInviteDisplayName] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>("member");
  const [inviteAvatar, setInviteAvatar] = useState<AvatarPresetId>("nazanin");
  const [editingAvatarUserId, setEditingAvatarUserId] = useState<string | null>(
    null
  );
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    setWorkspaceName(activeWorkspace.name);
  }, [activeWorkspace.id, activeWorkspace.name]);

  const invitePayload = createInvitePayloadFromWorkspace(
    activeWorkspace,
    currentUser
  );
  const inviteLink = buildTeamInviteUrl(invitePayload);

  const handleRenameWorkspace = (e: FormEvent) => {
    e.preventDefault();
    if (!workspaceName.trim()) return;
    updateWorkspaceName(activeWorkspace.id, workspaceName);
    showToast("تغییرات با موفقیت ذخیره شد");
  };

  const handleSendInvite = (e: FormEvent) => {
    e.preventDefault();
    if (!inviteIdentifier.trim()) return;

    const normalizedEmail = inviteIdentifier.includes("@")
      ? inviteIdentifier.trim()
      : `${inviteIdentifier.trim().replace(/^@/, "")}@taskline.app`;

    const { member } = inviteMemberToWorkspace({
      workspaceId: activeWorkspace.id,
      email: normalizedEmail,
      name: inviteDisplayName.trim() || undefined,
      role: inviteRole,
      avatarPreset: inviteAvatar,
    });

    pushNotification({
      workspaceId: activeWorkspace.id,
      actorId: currentUserId,
      type: "invite",
      title: `دعوت به «${activeWorkspace.name}»`,
      message: `${member.name} با نقش «${ROLE_LABELS[inviteRole]}» به فضای کاری اضافه شد.`,
    });

    setInviteIdentifier("");
    setInviteDisplayName("");
    showToast(`دعوت‌نامه برای ${member.name} ارسال و عضو به تیم اضافه شد`);
  };

  const handleCopyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
    } catch {
      // Fallback visual confirmation
    }
    setCopiedLink(true);
    showToast(
      "لینک دعوت گروه کپی شد! برای هم‌گروهی خود ارسال کنید",
      "success"
    );
    setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleSimulateGuestInvite = () => {
    simulateGuestInvite(invitePayload);
    showToast("در حال نمایش صفحه ورود با لینک دعوت مهمان...", "info");
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Active Workspace Name & Switcher */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/12 pb-3.5">
          <div className="flex items-center gap-2">
            <Building2 className="h-4.5 w-4.5 text-cyan-200" />
            <div>
              <h3 className="text-base font-extrabold text-white">
                تنظیمات فضای کاری
              </h3>
              <p className="text-xs text-white/60">
                فضای کاری فعال را انتخاب، ویرایش یا تیم جدیدی ایجاد کنید.
              </p>
            </div>
          </div>

          <GlassButton
            variant="glass"
            size="sm"
            onClick={() => openWorkspaceModal("create")}
            className="rounded-xl"
          >
            <Plus className="h-3.5 w-3.5 text-cyan-200" />
            <span>ساخت تیم جدید</span>
          </GlassButton>
        </div>

        {/* Workspace Quick Pills */}
        <div className="mb-4 flex flex-wrap gap-2">
          {workspaces.map((ws) => {
            const active = ws.id === activeWorkspace.id;
            return (
              <button
                key={ws.id}
                type="button"
                onClick={() => setActiveWorkspace(ws.id)}
                className={cn(
                  "flex cursor-pointer items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition-all",
                  active
                    ? "border-cyan-200/75 bg-cyan-300/20 text-white shadow-[0_0_14px_rgba(103,232,249,0.28)]"
                    : "border-white/15 bg-white/[0.05] text-white/75 hover:bg-white/12 hover:text-white"
                )}
              >
                <span>{ws.name}</span>
                <span className="rounded-full bg-white/15 px-1.5 py-0.5 text-[10px]">
                  {toPersianDigits(ws.members.length)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Rename Form */}
        <form
          onSubmit={handleRenameWorkspace}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="flex min-w-[220px] flex-1 flex-col gap-1.5">
            <label
              htmlFor="ws-name-input"
              className="text-xs font-semibold text-white/85"
            >
              نام فضای کاری فعال
            </label>
            <input
              id="ws-name-input"
              type="text"
              value={workspaceName}
              onChange={(e) => setWorkspaceName(e.target.value)}
              placeholder="فضای کاری شخصی یا تیم اصلی"
              className="h-11 rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/40 focus:border-cyan-300/60 focus:outline-none md:h-10.5 md:text-sm"
            />
          </div>

          <GlassButton
            type="submit"
            variant="glow"
            size="md"
            className="h-10.5 rounded-xl px-5 font-bold"
          >
            <Save className="h-4 w-4" />
            <span>ذخیره نام</span>
          </GlassButton>
        </form>
      </GlassCard>

      {/* Team Members List */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between border-b border-white/12 pb-3.5">
          <div className="flex items-center gap-2">
            <Users className="h-4.5 w-4.5 text-purple-200" />
            <div>
              <h3 className="text-base font-extrabold text-white">
                اعضای تیم ({toPersianDigits(activeWorkspace.members.length)})
              </h3>
              <p className="text-xs text-white/60">
                مدیریت نقش‌ها و دسترسی هم‌گروهی‌ها در «{activeWorkspace.name}».
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          {activeWorkspace.members.map((member) => {
            const isOwner = member.role === "owner" || member.id === currentUserId;
            const isEditingAvatar = editingAvatarUserId === member.id;
            const currentPreset = normalizeAvatarPreset(member.avatarPreset);

            return (
              <div
                key={member.id}
                className="flex flex-col gap-3 rounded-2xl border border-white/14 bg-white/[0.05] px-4 py-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingAvatarUserId(
                          isEditingAvatar ? null : member.id
                        )
                      }
                      title="تغییر شخصیت آواتار عضو"
                      className="group relative cursor-pointer rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                    >
                      <MemberAvatar user={member} size="md" showPresence />
                      <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full border border-white/60 bg-[#1c2644] text-cyan-200 opacity-0 transition-opacity group-hover:opacity-100">
                        <Sparkles className="h-2.5 w-2.5" />
                      </span>
                    </button>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-white">
                        {member.name}
                        {member.id === currentUserId && (
                          <span className="mr-1.5 text-[11px] font-medium text-cyan-200">
                            (شما)
                          </span>
                        )}
                      </p>
                      <p dir="ltr" className="truncate text-xs text-white/55">
                        {member.email ?? "member@taskline.app"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingAvatarUserId(
                          isEditingAvatar ? null : member.id
                        )
                      }
                      className={cn(
                        "cursor-pointer rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition-colors",
                        isEditingAvatar
                          ? "border-cyan-200/70 bg-cyan-300/20 text-cyan-100"
                          : "border-white/15 bg-white/8 text-white/75 hover:bg-white/16 hover:text-white"
                      )}
                    >
                      آواتار
                    </button>

                    {isOwner ? (
                      <span className="rounded-full border border-cyan-200/45 bg-cyan-300/18 px-3 py-1 text-[11px] font-bold text-cyan-100">
                        {ROLE_LABELS.owner}
                      </span>
                    ) : (
                      <>
                        <GlassSelect
                          size="sm"
                          ariaLabel={`نقش ${member.name}`}
                          value={member.role}
                          options={ASSIGNABLE_ROLE_OPTIONS}
                          onChange={(nextRole) => {
                            updateMemberRole(
                              activeWorkspace.id,
                              member.id,
                              nextRole
                            );
                            showToast("نقش عضو به‌روزرسانی شد");
                          }}
                          className="min-w-[116px]"
                        />

                        <button
                          type="button"
                          onClick={() => {
                            removeMemberFromWorkspace(
                              activeWorkspace.id,
                              member.id
                            );
                            showToast(`${member.name} از تیم حذف شد`, "info");
                          }}
                          aria-label={`حذف ${member.name}`}
                          className="flex h-8.5 w-8.5 cursor-pointer items-center justify-center rounded-xl border border-white/14 bg-white/8 text-white/70 hover:border-rose-300/50 hover:bg-rose-500/25 hover:text-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Inline 12-Character Avatar Editor for Teammate */}
                <AnimatePresence>
                  {isEditingAvatar && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="no-scrollbar flex items-center gap-2 overflow-x-auto border-t border-white/12 pt-3 pb-1">
                        {CHARACTER_ONLY_PRESETS.map((preset) => {
                          const selected =
                            !member.avatar && currentPreset === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() => {
                                updateMemberAvatar(member.id, preset.id);
                                setEditingAvatarUserId(null);
                                showToast(
                                  `آواتار ${member.name} به «${preset.name}» تغییر یافت`
                                );
                              }}
                              title={preset.name}
                              className={cn(
                                "flex shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl border p-1.5 transition-all",
                                selected
                                  ? "border-cyan-200/80 bg-cyan-300/22"
                                  : "border-white/12 bg-white/[0.04] hover:border-white/35 hover:bg-white/12"
                              )}
                            >
                              <div className="h-9 w-9 overflow-hidden rounded-full border border-white/55">
                                <CharacterAvatarSvg preset={preset.id} />
                              </div>
                              <span className="text-[10px] font-semibold text-white/85">
                                {preset.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Invite New Teammate */}
      <GlassCard variant="dark" className="p-5 sm:p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-white/12 pb-3.5">
          <UserPlus className="h-4.5 w-4.5 text-emerald-200" />
          <div>
            <h3 className="text-base font-extrabold text-white">
              دعوت هم‌گروهی جدید
            </h3>
            <p className="text-xs text-white/60">
              اعضای جدید بلافاصله در لیست «مسئول انجام» کارها قابل انتخاب خواهند بود.
            </p>
          </div>
        </div>

        <form onSubmit={handleSendInvite} className="flex flex-col gap-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <input
              type="text"
              value={inviteDisplayName}
              onChange={(e) => setInviteDisplayName(e.target.value)}
              placeholder="نام هم‌گروهی (مثلاً: مریم راد)"
              className="h-11 rounded-xl border border-white/18 bg-white/10 px-3.5 text-base text-white placeholder:text-white/45 focus:border-cyan-300/60 focus:outline-none md:h-10.5 md:text-xs"
            />
            <input
              type="text"
              required
              dir="ltr"
              value={inviteIdentifier}
              onChange={(e) => setInviteIdentifier(e.target.value)}
              placeholder="email@company.ir یا @username"
              className="h-11 rounded-xl border border-white/18 bg-white/10 px-3.5 text-base text-white placeholder:text-white/45 focus:border-cyan-300/60 focus:outline-none md:h-10.5 md:text-xs"
            />
            <GlassSelect
              ariaLabel="نقش دعوت‌شونده"
              value={inviteRole}
              options={ASSIGNABLE_ROLE_OPTIONS}
              onChange={(nextRole) => setInviteRole(nextRole)}
              className="w-full"
            />
          </div>

          {/* Select Character Avatar for New Teammate */}
          <div className="flex flex-col gap-2">
            <span className="text-[11px] font-semibold text-white/75">
              انتخاب آواتار شخصیت برای عضو جدید:
            </span>
            <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
              {CHARACTER_ONLY_PRESETS.map((preset) => {
                const selected = inviteAvatar === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setInviteAvatar(preset.id)}
                    className={cn(
                      "relative flex shrink-0 cursor-pointer flex-col items-center gap-1 rounded-xl border p-1.5 transition-all active:scale-95",
                      selected
                        ? "border-cyan-200/80 bg-cyan-300/22 shadow-[0_0_12px_rgba(103,232,249,0.35)]"
                        : "border-white/14 bg-white/[0.04] hover:border-white/32 hover:bg-white/10"
                    )}
                  >
                    <div className="h-9 w-9 overflow-hidden rounded-full border border-white/55">
                      <CharacterAvatarSvg preset={preset.id} />
                    </div>
                    <span className="text-[10px] font-semibold text-white/85">
                      {preset.name}
                    </span>
                    {selected && (
                      <span className="absolute top-1 left-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-cyan-300 text-[#0f172a]">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Shareable Team Invite Link Box + Guest Mode Tester */}
          <div className="mt-1 flex flex-col gap-2.5 rounded-2xl border border-cyan-200/30 bg-gradient-to-l from-cyan-400/12 via-white/[0.04] to-purple-500/12 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-extrabold text-cyan-100">
                <Link2 className="h-3.5 w-3.5 text-cyan-200" />
                <span>لینک دعوت اختصاصی «{activeWorkspace.name}»</span>
              </span>
              <span
                dir="ltr"
                className="rounded-full border border-white/18 bg-black/25 px-2 py-0.5 font-mono text-[10px] font-semibold text-cyan-100"
              >
                {invitePayload.code}
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-xl border border-white/16 bg-[#101830]/65 px-3 py-2">
              <code
                dir="ltr"
                className="min-w-0 flex-1 truncate text-xs text-cyan-100/95"
              >
                {inviteLink}
              </code>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyInviteLink}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-cyan-200/50 bg-cyan-300/20 px-4 text-xs font-bold text-white transition-all hover:border-cyan-200/80 hover:bg-cyan-300/30 active:scale-95"
              >
                {copiedLink ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                    <span>لینک دعوت کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-cyan-200" />
                    <span>کپی لینک دعوت</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleSimulateGuestInvite}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-xl border border-purple-200/45 bg-purple-400/18 px-4 text-xs font-bold text-purple-100 transition-all hover:border-purple-200/75 hover:bg-purple-400/28 active:scale-95"
              >
                <ExternalLink className="h-3.5 w-3.5 text-purple-200" />
                <span>تست لینک دعوت (حالت مهمان)</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-start gap-3">
            <GlassButton
              type="submit"
              variant="glow"
              size="md"
              className="h-10.5 rounded-xl px-5 font-bold"
            >
              <UserPlus className="h-4 w-4" />
              <span>ارسال دعوت‌نامه</span>
            </GlassButton>
          </div>
        </form>
      </GlassCard>
    </div>
  );
}
