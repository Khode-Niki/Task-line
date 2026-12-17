"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Copy,
  ExternalLink,
  Link2,
  Mail,
  Plus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import {
  CHARACTER_ONLY_PRESETS,
  CharacterAvatarSvg,
  GlassButton,
  GlassPanel,
  GlassSelect,
  MemberAvatar,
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

const INVITE_ROLES: UserRole[] = ["admin", "member", "viewer"];

export function WorkspaceModal() {
  const isOpen = useUIStore((s) => s.isWorkspaceModalOpen);
  const initialTab = useUIStore((s) => s.workspaceModalTab);
  const closeWorkspaceModal = useUIStore((s) => s.closeWorkspaceModal);

  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const currentUserId = useWorkspaceStore((s) => s.currentUserId);
  const createTeamWorkspace = useWorkspaceStore((s) => s.createTeamWorkspace);
  const inviteMemberToWorkspace = useWorkspaceStore(
    (s) => s.inviteMemberToWorkspace
  );
  const pushNotification = useCollaborationStore((s) => s.pushNotification);
  const showToast = useUIStore((s) => s.showToast);
  const simulateGuestInvite = useAuthStore((s) => s.simulateGuestInvite);

  const teamWorkspaces = workspaces.filter((w) => w.type === "team");

  const [tab, setTab] = useState<"create" | "invite">(initialTab);
  const [teamName, setTeamName] = useState("");
  const [initialEmails, setInitialEmails] = useState("");

  const [targetWorkspaceId, setTargetWorkspaceId] = useState(
    activeWorkspace.type === "team"
      ? activeWorkspace.id
      : teamWorkspaces[0]?.id ?? activeWorkspace.id
  );
  const [inviteName, setInviteName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<UserRole>("member");
  const [inviteAvatar, setInviteAvatar] = useState<AvatarPresetId>("parsa");
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setTab(initialTab);
    setTeamName("");
    setInitialEmails("");
    setInviteName("");
    setInviteEmail("");
    setInviteRole("member");
    setCopied(false);
    setFeedback(null);
    setTargetWorkspaceId(
      activeWorkspace.type === "team"
        ? activeWorkspace.id
        : teamWorkspaces[0]?.id ?? activeWorkspace.id
    );
  }, [isOpen, initialTab, activeWorkspace.id, activeWorkspace.type]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeWorkspaceModal();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, closeWorkspaceModal]);

  const targetWorkspace =
    workspaces.find((w) => w.id === targetWorkspaceId) ??
    teamWorkspaces[0] ??
    activeWorkspace;

  const invitePayload = createInvitePayloadFromWorkspace(
    targetWorkspace,
    currentUser
  );
  const inviteLink = buildTeamInviteUrl(invitePayload);

  const handleCreateTeam = (e: FormEvent) => {
    e.preventDefault();
    if (!teamName.trim()) return;

    const created = createTeamWorkspace(teamName);

    const parsedEmails = initialEmails
      .split(/[،,\s]+/)
      .map((item) => item.trim())
      .filter((item) => item.includes("@"));

    for (const email of parsedEmails) {
      inviteMemberToWorkspace({
        workspaceId: created.id,
        email,
        role: "member",
      });
    }

    pushNotification({
      workspaceId: created.id,
      actorId: currentUserId,
      type: "invite",
      title: `فضای تیمی «${created.name}» ساخته شد`,
      message:
        parsedEmails.length > 0
          ? `تیم جدید با ${toPersianDigits(parsedEmails.length)} دعوت‌نامه آماده همکاری است.`
          : "اکنون می‌توانید اعضای تیم را دعوت کرده و کارها را محول کنید.",
    });

    closeWorkspaceModal();
  };

  const handleInviteMember = (e: FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;

    const { member } = inviteMemberToWorkspace({
      workspaceId: targetWorkspace.id,
      email: inviteEmail,
      name: inviteName,
      role: inviteRole,
      avatarPreset: inviteAvatar,
    });

    pushNotification({
      workspaceId: targetWorkspace.id,
      actorId: currentUserId,
      type: "invite",
      title: `دعوت به «${targetWorkspace.name}»`,
      message: `${member.name} با نقش ${ROLE_LABELS[inviteRole]} به تیم اضافه شد.`,
    });

    setInviteName("");
    setInviteEmail("");
    setFeedback(`${member.name} به «${targetWorkspace.name}» اضافه شد.`);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
    } catch {
      // Visual confirmation fallback
    }
    setCopied(true);
    showToast(
      "لینک دعوت گروه کپی شد! برای هم‌گروهی خود ارسال کنید",
      "success"
    );
    setTimeout(() => setCopied(false), 2200);
  };

  const handleTestInviteGuest = () => {
    closeWorkspaceModal();
    simulateGuestInvite(invitePayload);
    showToast("در حال نمایش صفحه ورود با لینک دعوت مهمان...", "info");
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 md:items-center md:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="workspace-modal-title"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeWorkspaceModal}
            className="fixed inset-0 bg-[#080d1e]/60 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="relative z-10 w-full md:max-w-[500px]"
          >
            <GlassPanel
              variant="sidebar"
              glow="iridescent"
              brightRefraction
              className="max-h-[92dvh] overflow-y-auto rounded-t-[28px] rounded-b-none bg-[#17203b]/90 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_32px_90px_-12px_rgba(6,10,24,0.85)] backdrop-blur-2xl md:max-h-[90vh] md:rounded-[24px] md:p-6"
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/30 md:hidden"
              />
              {/* Header */}
              <div className="mb-4 flex items-center justify-between border-b border-white/14 pb-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-300/80 to-purple-400/85 text-[#141c38]">
                    {tab === "create" ? (
                      <Users className="h-4.5 w-4.5 stroke-[2.3]" />
                    ) : (
                      <UserPlus className="h-4.5 w-4.5 stroke-[2.3]" />
                    )}
                  </span>
                  <div>
                    <h2
                      id="workspace-modal-title"
                      className="text-base font-extrabold text-white"
                    >
                      مدیریت فضای کاری تیمی
                    </h2>
                    <p className="text-[11px] text-white/60">
                      ساخت تیم جدید و دعوت هم‌تیمی‌ها با ایمیل یا لینک اختصاصی
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeWorkspaceModal}
                  aria-label="بستن"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/75 hover:bg-white/18 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Tabs */}
              <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl border border-white/16 bg-white/8 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab("create");
                    setFeedback(null);
                  }}
                  className={cn(
                    "h-9 cursor-pointer rounded-xl text-xs font-bold transition-all",
                    tab === "create"
                      ? "glass-segmented-active text-[#141d38]"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  )}
                >
                  ساخت تیم جدید
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab("invite");
                    setFeedback(null);
                  }}
                  className={cn(
                    "h-9 cursor-pointer rounded-xl text-xs font-bold transition-all",
                    tab === "invite"
                      ? "glass-segmented-active text-[#141d38]"
                      : "text-white/75 hover:bg-white/10 hover:text-white"
                  )}
                >
                  دعوت عضو جدید
                </button>
              </div>

              {tab === "create" ? (
                <form
                  onSubmit={handleCreateTeam}
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="team-name-input"
                      className="text-xs font-semibold text-white/85"
                    >
                      نام تیم یا پروژه <span className="text-rose-300">*</span>
                    </label>
                    <input
                      id="team-name-input"
                      type="text"
                      autoFocus
                      required
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      placeholder="مثلاً: تیم طراحی محصول، تیم فنی..."
                      className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/45 focus:border-cyan-300/60 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:text-sm"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor="team-emails-input"
                      className="text-xs font-semibold text-white/85"
                    >
                      ایمیل هم‌تیمی‌ها برای دعوت اولیه (اختیاری)
                    </label>
                    <textarea
                      id="team-emails-input"
                      rows={2}
                      dir="ltr"
                      value={initialEmails}
                      onChange={(e) => setInitialEmails(e.target.value)}
                      placeholder="ali@company.ir, mina@company.ir"
                      className="w-full resize-none rounded-xl border border-white/18 bg-white/8 px-3.5 py-2.5 text-base text-white placeholder:text-white/40 focus:border-cyan-300/55 focus:outline-none md:text-xs"
                    />
                  </div>

                  <div className="mt-2 flex items-center gap-2 border-t border-white/14 pt-4">
                    <GlassButton
                      type="submit"
                      variant="glow"
                      size="md"
                      className="h-10 rounded-xl px-5 font-bold"
                    >
                      <Plus className="h-4 w-4 stroke-[2.4]" />
                      <span>ایجاد فضای تیمی</span>
                    </GlassButton>
                    <GlassButton
                      type="button"
                      variant="glass"
                      size="md"
                      onClick={closeWorkspaceModal}
                      className="h-10 rounded-xl px-4"
                    >
                      انصراف
                    </GlassButton>
                  </div>
                </form>
              ) : (
                <div className="flex flex-col gap-4">
                  {/* Target Workspace Select */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-white/85">
                      انتخاب تیم مقصد
                    </span>
                    <GlassSelect
                      ariaLabel="انتخاب تیم مقصد"
                      value={targetWorkspace.id}
                      options={teamWorkspaces.map((ws) => ({
                        value: ws.id,
                        label: ws.name,
                        description: `${toPersianDigits(ws.members.length)} عضو فعال`,
                      }))}
                      onChange={(nextId) => setTargetWorkspaceId(nextId)}
                      className="w-full"
                    />
                  </div>

                  {/* Shareable Invite Link */}
                  <div className="flex flex-col gap-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-white/85">
                      <Link2 className="h-3.5 w-3.5 text-cyan-200" />
                      <span>لینک دعوت اختصاصی</span>
                    </span>
                    <div className="flex items-center gap-2 rounded-xl border border-white/18 bg-white/8 p-1.5">
                      <code
                        dir="ltr"
                        className="min-w-0 flex-1 truncate px-2 text-xs text-cyan-100"
                      >
                        {inviteLink}
                      </code>
                      <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-cyan-200/45 bg-cyan-300/20 px-3 text-[11px] font-bold text-white transition-colors hover:bg-cyan-300/30"
                      >
                        {copied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-300" />
                            <span>کپی شد</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-cyan-200" />
                            <span>کپی لینک دعوت</span>
                          </>
                        )}
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={handleTestInviteGuest}
                      className="inline-flex h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-purple-200/40 bg-purple-400/16 px-3 text-[11px] font-bold text-purple-100 transition-colors hover:border-purple-200/70 hover:bg-purple-400/26"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>تست لینک دعوت (حالت مهمان)</span>
                    </button>
                  </div>

                  {/* Email Invitation Form */}
                  <form
                    onSubmit={handleInviteMember}
                    className="flex flex-col gap-3 rounded-2xl border border-white/14 bg-white/[0.05] p-3.5"
                  >
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-white/85">
                      <Mail className="h-3.5 w-3.5 text-purple-200" />
                      <span>دعوت مستقیم با ایمیل</span>
                    </span>

                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={inviteName}
                        onChange={(e) => setInviteName(e.target.value)}
                        placeholder="نام هم‌تیمی (مثلاً: پارسا علوی)"
                        className="h-11 rounded-xl border border-white/18 bg-white/10 px-3 text-base text-white placeholder:text-white/45 focus:border-cyan-300/55 focus:outline-none md:h-9.5 md:text-xs"
                      />
                      <input
                        type="email"
                        required
                        dir="ltr"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="member@company.ir"
                        className="h-11 rounded-xl border border-white/18 bg-white/10 px-3 text-base text-white placeholder:text-white/45 focus:border-cyan-300/55 focus:outline-none md:h-9.5 md:text-xs"
                      />
                    </div>

                    <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
                      {CHARACTER_ONLY_PRESETS.map((preset) => {
                        const selected = inviteAvatar === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() => setInviteAvatar(preset.id)}
                            title={preset.name}
                            className={cn(
                              "flex shrink-0 cursor-pointer flex-col items-center gap-0.5 rounded-xl border p-1 transition-all",
                              selected
                                ? "border-cyan-200/80 bg-cyan-300/24"
                                : "border-white/12 bg-white/[0.04] hover:border-white/30"
                            )}
                          >
                            <div className="h-8 w-8 overflow-hidden rounded-full border border-white/55">
                              <CharacterAvatarSvg preset={preset.id} />
                            </div>
                            <span className="text-[9.5px] font-semibold text-white/80">
                              {preset.name}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {INVITE_ROLES.map((role) => (
                          <button
                            key={role}
                            type="button"
                            onClick={() => setInviteRole(role)}
                            className={cn(
                              "h-8 cursor-pointer rounded-lg border px-2.5 text-[11px] font-semibold transition-all",
                              inviteRole === role
                                ? "border-cyan-200/70 bg-cyan-300/22 text-white"
                                : "border-white/14 bg-white/6 text-white/65 hover:bg-white/12"
                            )}
                          >
                            {ROLE_LABELS[role]}
                          </button>
                        ))}
                      </div>

                      <GlassButton
                        type="submit"
                        variant="glow"
                        size="sm"
                        className="h-8.5 rounded-xl px-4 font-bold"
                      >
                        <UserPlus className="h-3.5 w-3.5" />
                        <span>ارسال دعوت</span>
                      </GlassButton>
                    </div>

                    {feedback && (
                      <p className="text-[11px] font-semibold text-emerald-300">
                        {feedback}
                      </p>
                    )}
                  </form>

                  {/* Current Team Members */}
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-semibold text-white/65">
                      اعضای فعلی ({toPersianDigits(targetWorkspace.members.length)})
                    </span>
                    <div className="flex max-h-[140px] flex-col gap-1.5 overflow-y-auto">
                      {targetWorkspace.members.map((member) => (
                        <div
                          key={member.id}
                          className="flex items-center justify-between rounded-xl border border-white/12 bg-white/6 px-3 py-2"
                        >
                          <div className="flex items-center gap-2.5">
                            <MemberAvatar
                              user={member}
                              size="sm"
                              showPresence
                            />
                            <div>
                              <p className="text-xs font-bold text-white">
                                {member.name}
                              </p>
                              <p
                                dir="ltr"
                                className="text-[10px] text-white/55"
                              >
                                {member.email ?? "taskline.app"}
                              </p>
                            </div>
                          </div>
                          <span className="rounded-full border border-white/18 bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-white/80">
                            {ROLE_LABELS[member.role]}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </GlassPanel>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
