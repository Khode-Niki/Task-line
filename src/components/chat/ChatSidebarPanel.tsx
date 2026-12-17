"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Hash,
  MessageCircle,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { GlassCard, MemberAvatar } from "@/components/ui";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import { useChatStore, useUIStore, useWorkspaceStore } from "@/store";
import type { EntityId, User } from "@/types/schema";

interface ChatSidebarPanelProps {
  onSelectChannel?: (channelId: EntityId) => void;
  className?: string;
}

function getPresenceMeta(presence?: User["presence"]): {
  label: string;
  textClass: string;
  dotClass: string;
} {
  switch (presence) {
    case "offline":
      return {
        label: "آفلاین",
        textClass: "text-white/45",
        dotClass: "bg-slate-400/70",
      };
    case "busy":
    case "away":
      return {
        label: "مشغول",
        textClass: "text-amber-200/90",
        dotClass: "bg-amber-300 shadow-[0_0_6px_rgba(252,211,77,0.8)]",
      };
    default:
      return {
        label: "آنلاین",
        textClass: "text-emerald-200/95",
        dotClass: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]",
      };
  }
}

export function ChatSidebarPanel({
  onSelectChannel,
  className,
}: ChatSidebarPanelProps) {
  const [search, setSearch] = useState("");
  const [isCreatingGroup, setIsCreatingGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [newGroupDesc, setNewGroupDesc] = useState("");
  const [selectedMemberIds, setSelectedMemberIds] = useState<EntityId[]>([]);

  const channels = useChatStore((s) => s.channels);
  const messages = useChatStore((s) => s.messages);
  const activeChannelId = useChatStore((s) => s.activeChannelId);
  const setActiveChannel = useChatStore((s) => s.setActiveChannel);
  const createGroupChannel = useChatStore((s) => s.createGroupChannel);
  const openOrCreateDmChannel = useChatStore((s) => s.openOrCreateDmChannel);

  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const usersById = useWorkspaceStore((s) => s.usersById);
  const showToast = useUIStore((s) => s.showToast);

  const allTeammates = useMemo(
    () =>
      Object.values(usersById).filter((user) => user.id !== currentUser.id),
    [usersById, currentUser.id]
  );

  const normalizedQuery = search.trim().toLowerCase();

  // Group channels filtered by name, description, or matching message body
  const groupChannels = useMemo(() => {
    const groups = channels.filter((ch) => ch.type === "group");
    if (!normalizedQuery) return groups;
    return groups.filter((ch) => {
      if (
        ch.name.toLowerCase().includes(normalizedQuery) ||
        ch.description?.toLowerCase().includes(normalizedQuery)
      ) {
        return true;
      }
      return messages.some(
        (m) =>
          m.channelId === ch.id &&
          m.body.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [channels, messages, normalizedQuery]);

  // Direct message contacts filtered by name, role, or matching DM message body
  const filteredContacts = useMemo(() => {
    if (!normalizedQuery) return allTeammates;
    return allTeammates.filter((member) => {
      if (
        member.name.toLowerCase().includes(normalizedQuery) ||
        member.roleTitle?.toLowerCase().includes(normalizedQuery)
      ) {
        return true;
      }
      const dmChannel = channels.find(
        (ch) => ch.type === "dm" && ch.dmUserId === member.id
      );
      if (!dmChannel) return false;
      return messages.some(
        (m) =>
          m.channelId === dmChannel.id &&
          m.body.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [allTeammates, channels, messages, normalizedQuery]);

  // Map latest message per channel for crisp previews
  const latestMessageByChannel = useMemo(() => {
    const map = new Map<EntityId, (typeof messages)[number]>();
    for (const msg of messages) {
      map.set(msg.channelId, msg);
    }
    return map;
  }, [messages]);

  const handleOpenCreateGroup = () => {
    setIsCreatingGroup((prev) => {
      const next = !prev;
      if (next) {
        setSelectedMemberIds(allTeammates.map((m) => m.id));
      }
      return next;
    });
  };

  const toggleGroupMember = (memberId: EntityId) => {
    setSelectedMemberIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGroupName.trim();
    if (!trimmed) return;

    const created = createGroupChannel({
      workspaceId: activeWorkspace.id,
      name: trimmed,
      description: newGroupDesc.trim() || undefined,
      memberIds: [currentUser.id, ...selectedMemberIds],
    });

    setNewGroupName("");
    setNewGroupDesc("");
    setIsCreatingGroup(false);
    showToast(`کانال «# ${created.name}» ساخته شد`, "success");
    onSelectChannel?.(created.id);
  };

  const handleSelectGroup = (channelId: EntityId) => {
    setActiveChannel(channelId);
    onSelectChannel?.(channelId);
  };

  const handleSelectDm = (member: User) => {
    const dm = openOrCreateDmChannel(
      activeWorkspace.id,
      currentUser.id,
      member.id,
      member.name
    );
    onSelectChannel?.(dm.id);
  };

  const onlineCount = useMemo(
    () =>
      allTeammates.filter((m) => !m.presence || m.presence === "online")
        .length + 1,
    [allTeammates]
  );

  return (
    <GlassCard
      variant="dark"
      edgeGlint="cyan-right"
      className={cn(
        "flex h-full min-h-0 flex-col gap-3.5 overflow-hidden p-3.5 sm:p-4",
        className
      )}
    >
      {/* Top Panel Heading */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-cyan-200/35 bg-gradient-to-br from-cyan-300/25 to-purple-400/25 text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
            <MessageCircle className="h-4 w-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-white">گفتگوی تیمی</h2>
            <p className="text-[11px] font-medium text-emerald-200/85">
              {toPersianDigits(onlineCount)} نفر آنلاین
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenCreateGroup}
          className={cn(
            "inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-all active:scale-95",
            isCreatingGroup
              ? "border-cyan-200/60 bg-cyan-300/22 text-white"
              : "border-white/22 bg-white/10 text-white/90 hover:border-cyan-200/45 hover:bg-white/16"
          )}
        >
          {isCreatingGroup ? (
            <X className="h-3.5 w-3.5" />
          ) : (
            <Plus className="h-3.5 w-3.5 text-cyan-200" />
          )}
          <span>ساخت گروه جدید</span>
        </button>
      </div>

      {/* Search Bar (16px on mobile to prevent iOS Safari zoom) */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-white/50" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجو در پیام‌ها و کانال‌ها..."
          aria-label="جستجو در پیام‌ها و کانال‌ها"
          className="h-10 w-full rounded-xl border border-white/18 bg-white/10 pr-9 pl-8 text-base text-white placeholder:text-white/45 backdrop-blur-md transition-colors focus:border-cyan-300/60 focus:bg-white/14 focus:outline-none md:text-xs"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label="پاک کردن جستجو"
            className="absolute top-1/2 left-2 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white/80 hover:bg-white/25"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Create New Group Channel Form */}
      <AnimatePresence initial={false}>
        {isCreatingGroup && (
          <motion.form
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            onSubmit={handleCreateGroupSubmit}
            className="overflow-hidden"
          >
            <div className="space-y-2.5 rounded-2xl border border-cyan-200/35 bg-gradient-to-b from-cyan-400/12 to-purple-500/12 p-3 backdrop-blur-xl">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-100">
                <Sparkles className="h-3.5 w-3.5" />
                <span>ایجاد کانال گروهی جدید</span>
              </div>

              <input
                type="text"
                required
                value={newGroupName}
                onChange={(e) => setNewGroupName(e.target.value)}
                placeholder="نام کانال (مثلاً: طراحی محصول)"
                className="h-9 w-full rounded-xl border border-white/20 bg-[#121a33]/65 px-3 text-base text-white placeholder:text-white/45 focus:border-cyan-300/65 focus:outline-none md:text-xs"
              />

              <input
                type="text"
                value={newGroupDesc}
                onChange={(e) => setNewGroupDesc(e.target.value)}
                placeholder="توضیح کوتاه (اختیاری)..."
                className="h-9 w-full rounded-xl border border-white/15 bg-[#121a33]/50 px-3 text-base text-white placeholder:text-white/40 focus:border-cyan-300/55 focus:outline-none md:text-xs"
              />

              <div className="space-y-1">
                <span className="block text-[10px] font-semibold text-white/65">
                  اعضای کانال:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {allTeammates.map((member) => {
                    const isSelected = selectedMemberIds.includes(member.id);
                    return (
                      <button
                        key={member.id}
                        type="button"
                        onClick={() => toggleGroupMember(member.id)}
                        className={cn(
                          "inline-flex cursor-pointer items-center gap-1.5 rounded-full border py-0.5 pr-1 pl-2 text-[10px] font-semibold transition-all",
                          isSelected
                            ? "border-cyan-200/60 bg-cyan-300/20 text-white"
                            : "border-white/15 bg-white/6 text-white/60 hover:bg-white/12"
                        )}
                      >
                        <MemberAvatar user={member} size="xs" />
                        <span>{member.name.split(" ")[0]}</span>
                        {isSelected && (
                          <Check className="h-2.5 w-2.5 text-cyan-200" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <button
                  type="submit"
                  className="flex-1 cursor-pointer rounded-xl border border-cyan-200/60 bg-gradient-to-l from-cyan-300/35 to-purple-400/35 py-1.5 text-xs font-bold text-white shadow-[0_4px_14px_rgba(103,232,249,0.22)] transition-all hover:brightness-110 active:scale-[0.98]"
                >
                  ساخت کانال
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreatingGroup(false)}
                  className="cursor-pointer rounded-xl border border-white/18 bg-white/8 px-3 py-1.5 text-xs font-medium text-white/75 hover:bg-white/14"
                >
                  انصراف
                </button>
              </div>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Scrollable Channels & DMs Lists */}
      <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto pl-0.5">
        {/* Group Channels Section */}
        <section aria-label="کانال‌های گروهی" className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-white/60">
              <Users className="h-3.5 w-3.5 text-cyan-200/80" />
              <span>کانال‌های گروهی</span>
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/65">
              {toPersianDigits(groupChannels.length)}
            </span>
          </div>

          {groupChannels.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-center text-[11px] text-white/50">
              کانالی مطابق جستجو پیدا نشد.
            </p>
          ) : (
            <div className="space-y-1">
              {groupChannels.map((ch) => {
                const isActive = ch.id === activeChannelId;
                const lastMsg = latestMessageByChannel.get(ch.id);
                const lastSender = lastMsg
                  ? usersById[lastMsg.senderId]
                  : undefined;

                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectGroup(ch.id)}
                    className={cn(
                      "group relative flex min-h-[54px] w-full cursor-pointer items-center gap-2.5 rounded-2xl border px-2.5 py-2 text-right transition-all active:scale-[0.99]",
                      isActive
                        ? "border-cyan-200/50 bg-gradient-to-l from-cyan-300/22 via-sky-300/14 to-purple-400/22 text-white shadow-[0_8px_22px_-8px_rgba(103,232,249,0.45),inset_0_1px_0_rgba(255,255,255,0.42)]"
                        : "border-transparent bg-white/[0.04] text-white/80 hover:border-white/16 hover:bg-white/[0.1]"
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors",
                        isActive
                          ? "border-cyan-200/55 bg-cyan-300/25 text-cyan-100"
                          : "border-white/14 bg-white/8 text-white/70 group-hover:text-cyan-200"
                      )}
                    >
                      <Hash className="h-4 w-4" />
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-extrabold text-white">
                          {ch.name}
                        </span>
                        {lastMsg && (
                          <span className="shrink-0 text-[10px] font-medium text-white/45">
                            {lastMsg.timeLabel}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-white/55">
                        {lastMsg ? (
                          <>
                            <span className="font-semibold text-white/75">
                              {(lastSender?.name ?? "عضو").split(" ")[0]}:
                            </span>{" "}
                            {lastMsg.body}
                          </>
                        ) : (
                          ch.description ?? "شروع گفتگوی جدید..."
                        )}
                      </p>
                    </div>

                    {ch.unreadCount > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-white/60 bg-gradient-to-tr from-cyan-300 to-sky-400 px-1.5 text-[10px] font-extrabold text-[#0f172a] shadow-[0_0_12px_rgba(103,232,249,0.8)]">
                        {toPersianDigits(ch.unreadCount)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Direct Messages Section */}
        <section aria-label="پیام‌های مستقیم" className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-bold text-white/60">
              پیام‌های مستقیم
            </span>
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/65">
              {toPersianDigits(filteredContacts.length)}
            </span>
          </div>

          {filteredContacts.length === 0 ? (
            <p className="rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-center text-[11px] text-white/50">
              هم‌تیمی مطابق جستجو پیدا نشد.
            </p>
          ) : (
            <div className="space-y-1">
              {filteredContacts.map((member) => {
                const dmChannel = channels.find(
                  (ch) => ch.type === "dm" && ch.dmUserId === member.id
                );
                const isActive = dmChannel?.id === activeChannelId;
                const lastMsg = dmChannel
                  ? latestMessageByChannel.get(dmChannel.id)
                  : undefined;
                const presence = getPresenceMeta(member.presence);
                const unread = dmChannel?.unreadCount ?? 0;

                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => handleSelectDm(member)}
                    className={cn(
                      "group flex min-h-[54px] w-full cursor-pointer items-center gap-2.5 rounded-2xl border px-2.5 py-2 text-right transition-all active:scale-[0.99]",
                      isActive
                        ? "border-cyan-200/50 bg-gradient-to-l from-cyan-300/22 via-sky-300/14 to-purple-400/22 text-white shadow-[0_8px_22px_-8px_rgba(103,232,249,0.45),inset_0_1px_0_rgba(255,255,255,0.42)]"
                        : "border-transparent bg-white/[0.04] text-white/80 hover:border-white/16 hover:bg-white/[0.1]"
                    )}
                  >
                    <MemberAvatar user={member} size="md" showPresence />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold text-white">
                          {member.name}
                        </span>
                        <span
                          className={cn(
                            "inline-flex shrink-0 items-center gap-1 text-[10px] font-semibold",
                            presence.textClass
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              "h-1.5 w-1.5 rounded-full",
                              presence.dotClass
                            )}
                          />
                          <span>{presence.label}</span>
                        </span>
                      </div>

                      <p className="mt-0.5 truncate text-[11px] text-white/55">
                        {lastMsg?.body ?? member.roleTitle ?? "شروع گفتگوی خصوصی..."}
                      </p>
                    </div>

                    {unread > 0 && (
                      <span className="flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full border border-white/60 bg-gradient-to-tr from-cyan-300 to-sky-400 px-1.5 text-[10px] font-extrabold text-[#0f172a] shadow-[0_0_12px_rgba(103,232,249,0.8)]">
                        {toPersianDigits(unread)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </GlassCard>
  );
}
