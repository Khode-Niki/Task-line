"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Hash,
  Link2,
  MessageSquareText,
  Pin,
  Sparkles,
  UserPlus,
  X,
} from "lucide-react";
import { AvatarStack, GlassCard, MemberAvatar } from "@/components/ui";
import { cn } from "@/lib/cn";
import {
  buildTeamInviteUrl,
  createInvitePayloadFromWorkspace,
} from "@/lib/invite";
import { toPersianDigits } from "@/lib/persian";
import {
  selectChannelMessages,
  useAuthStore,
  useChatStore,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { ChatChannel, ChatMessage, EntityId, User } from "@/types/schema";
import { ChatComposer } from "./ChatComposer";
import { ChatMessageBubble } from "./ChatMessageBubble";
import { ChatSidebarPanel } from "./ChatSidebarPanel";

/**
 * Generates a realistic contextual Persian reply for the simulated live team demo.
 */
function buildContextualTeammateReply(params: {
  userText: string;
  currentUserFirstName: string;
  channel: ChatChannel;
  linkedTaskTitle?: string;
  mentionedResponder: boolean;
}): string {
  const {
    userText,
    currentUserFirstName,
    channel,
    linkedTaskTitle,
    mentionedResponder,
  } = params;

  if (linkedTaskTitle) {
    const taskReplies = [
      `حتماً @${currentUserFirstName}! تسک «${linkedTaskTitle}» رو همین الان باز کردم و وضعیتش رو بررسی می‌کنم 🙌`,
      `ممنون بابت پیوست کردن «${linkedTaskTitle}»؛ تا ساعتی دیگه آپدیت نهایی رو روی همین کار ثبت می‌کنم ✅`,
    ];
    return taskReplies[userText.length % taskReplies.length];
  }

  if (mentionedResponder) {
    return `سلام @${currentUserFirstName} جان! منشن رو دیدم، همین الان پیگیریش می‌کنم و نتیجه رو همینجا خبر میدم 🚀`;
  }

  if (/[؟?]|چطور|آماده|کی|بررسی/.test(userText)) {
    return `همه‌چیز طبق برنامه پیش میره @${currentUserFirstName}! تا نیم ساعت آینده نسخه نهایی رو برای بررسی توی لیست تسک‌ها قرار میدم ✨`;
  }

  if (channel.type === "dm") {
    return `پیامت رسید @${currentUserFirstName}! کاملاً موافقم، بریم جلو و اگر نیاز به تسک جدید بود از همین پیام تبدیلش می‌کنیم 💡`;
  }

  if (channel.id === "ch_task_followups") {
    return `ثبت شد! منم وضعیت بخش خودم رو به‌روز کردم تا گزارش عملکرد هفته دقیق بمونه 📊`;
  }

  if (channel.id === "ch_brainstorm") {
    return `ایده فوق‌العاده‌ایه 🔥 پیشنهاد می‌کنم همین پیام رو با دکمه «تبدیل به کار» بفرستیم توی لیست برنامه‌ریزی هفته بعد!`;
  }

  return `عالیه @${currentUserFirstName}! همه بچه‌ها در جریانند و هماهنگ پیش می‌ریم 👏`;
}

export function ChatView() {
  const [mobilePane, setMobilePane] = useState<"list" | "conversation">("list");
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [pinsExpanded, setPinsExpanded] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [highlightedMsgId, setHighlightedMsgId] = useState<EntityId | null>(
    null
  );

  const feedEndRef = useRef<HTMLDivElement>(null);
  const replyTimersRef = useRef<Set<ReturnType<typeof setTimeout>>>(new Set());

  const channels = useChatStore((s) => s.channels);
  const messages = useChatStore((s) => s.messages);
  const activeChannelId = useChatStore((s) => s.activeChannelId);
  const typingByChannel = useChatStore((s) => s.typingByChannel);
  const setActiveChannel = useChatStore((s) => s.setActiveChannel);
  const sendMessage = useChatStore((s) => s.sendMessage);
  const setTypingUser = useChatStore((s) => s.setTypingUser);

  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const usersById = useWorkspaceStore((s) => s.usersById);
  const tasks = useTasksStore((s) => s.tasks);
  const showToast = useUIStore((s) => s.showToast);
  const simulateGuestInvite = useAuthStore((s) => s.simulateGuestInvite);

  const inviteTargetWorkspace = useMemo(
    () =>
      activeWorkspace.type === "team"
        ? activeWorkspace
        : workspaces.find((w) => w.type === "team") ?? activeWorkspace,
    [activeWorkspace, workspaces]
  );

  const chatInvitePayload = useMemo(
    () => createInvitePayloadFromWorkspace(inviteTargetWorkspace, currentUser),
    [inviteTargetWorkspace, currentUser]
  );
  const chatInviteUrl = useMemo(
    () => buildTeamInviteUrl(chatInvitePayload),
    [chatInvitePayload]
  );

  const handleCopyChatInvite = async () => {
    try {
      await navigator.clipboard.writeText(chatInviteUrl);
    } catch {
      // Visual confirmation fallback
    }
    setInviteCopied(true);
    showToast(
      "لینک دعوت گروه کپی شد! برای هم‌گروهی خود ارسال کنید",
      "success"
    );
    setTimeout(() => setInviteCopied(false), 2200);
  };

  const handleTestChatInviteGuest = () => {
    setInviteOpen(false);
    simulateGuestInvite(chatInvitePayload);
    showToast("در حال نمایش صفحه ورود با لینک دعوت مهمان...", "info");
  };

  const activeChannel = useMemo(
    () => channels.find((ch) => ch.id === activeChannelId) ?? channels[0],
    [channels, activeChannelId]
  );

  // Mark active channel as read when visible (always on desktop lg+, or when mobile enters conversation)
  useEffect(() => {
    if (!activeChannel || activeChannel.unreadCount <= 0) return;
    const isDesktop =
      typeof window !== "undefined" && window.innerWidth >= 1024;
    if (isDesktop || mobilePane === "conversation") {
      setActiveChannel(activeChannel.id);
    }
  }, [activeChannel, mobilePane, setActiveChannel]);

  // Clean up any pending simulated typing timers on unmount
  useEffect(() => {
    const timers = replyTimersRef.current;
    return () => {
      timers.forEach((t) => clearTimeout(t));
      timers.clear();
    };
  }, []);

  const channelMessages = useMemo(
    () =>
      activeChannel ? selectChannelMessages(messages, activeChannel.id) : [],
    [messages, activeChannel]
  );

  const messageMap = useMemo(() => {
    const map = new Map<EntityId, ChatMessage>();
    for (const msg of channelMessages) {
      map.set(msg.id, msg);
    }
    return map;
  }, [channelMessages]);

  const pinnedMessages = useMemo(
    () => channelMessages.filter((m) => m.isPinned),
    [channelMessages]
  );

  const channelMembers = useMemo(() => {
    if (!activeChannel) return [];
    return activeChannel.memberIds
      .map((id) => usersById[id])
      .filter((u): u is User => Boolean(u));
  }, [activeChannel, usersById]);

  const onlineMembersCount = useMemo(
    () =>
      channelMembers.filter((m) => !m.presence || m.presence === "online")
        .length,
    [channelMembers]
  );

  const dmPartner =
    activeChannel?.type === "dm" && activeChannel.dmUserId
      ? usersById[activeChannel.dmUserId]
      : undefined;

  const typingUserId = activeChannel
    ? typingByChannel[activeChannel.id] ?? null
    : null;
  const typingUser = typingUserId ? usersById[typingUserId] : undefined;

  // Scroll smoothly to bottom whenever messages or typing state changes
  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [channelMessages.length, typingUserId, activeChannel?.id]);

  // Reset reply draft & pin panel when switching channels
  useEffect(() => {
    setReplyTo(null);
    setPinsExpanded(false);
  }, [activeChannel?.id]);

  const handleSelectChannelFromList = (channelId: EntityId) => {
    setActiveChannel(channelId);
    setMobilePane("conversation");
  };

  const handleJumpToMessage = (messageId: EntityId) => {
    const el = document.getElementById(`chat-msg-${messageId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      setHighlightedMsgId(messageId);
      const timer = setTimeout(() => {
        setHighlightedMsgId((prev) => (prev === messageId ? null : prev));
        replyTimersRef.current.delete(timer);
      }, 1800);
      replyTimersRef.current.add(timer);
    }
  };

  const handleSend = ({
    body,
    linkedTaskId,
  }: {
    body: string;
    linkedTaskId: EntityId | null;
  }) => {
    if (!activeChannel) return;

    const targetChannel = activeChannel;
    sendMessage({
      channelId: targetChannel.id,
      workspaceId: activeWorkspace.id,
      senderId: currentUser.id,
      body,
      replyToId: replyTo?.id ?? null,
      linkedTaskId,
    });
    setReplyTo(null);

    // Choose a live teammate responder for the simulated team conversation experience
    const candidateTeammates = channelMembers.filter(
      (u) => u.id !== currentUser.id
    );
    if (candidateTeammates.length === 0) return;

    // Prefer an explicitly @mentioned teammate if found
    let mentionedResponder: User | undefined;
    const mentions = body.match(/@([\u0600-\u06FFa-zA-Z0-9_]+)/g);
    if (mentions) {
      for (const raw of mentions) {
        const token = raw.slice(1).toLowerCase();
        const found = candidateTeammates.find((u) => {
          const first = u.name.split(" ")[0]?.toLowerCase() ?? "";
          return first === token || u.name.toLowerCase().includes(token);
        });
        if (found) {
          mentionedResponder = found;
          break;
        }
      }
    }

    const onlineCandidates = candidateTeammates.filter(
      (u) => !u.presence || u.presence === "online"
    );
    const pool =
      onlineCandidates.length > 0 ? onlineCandidates : candidateTeammates;
    const responder =
      mentionedResponder ??
      (targetChannel.type === "dm" && dmPartner
        ? dmPartner
        : pool[channelMessages.length % pool.length]);

    if (!responder) return;

    const linkedTaskTitle = linkedTaskId
      ? tasks.find((t) => t.id === linkedTaskId)?.title
      : undefined;

    const currentUserFirstName =
      currentUser.name.split(" ")[0] ?? currentUser.name;

    // Start typing indicator immediately, then send contextual reply after 1.5s
    setTypingUser(targetChannel.id, responder.id);

    const timer = setTimeout(() => {
      setTypingUser(targetChannel.id, null);
      sendMessage({
        channelId: targetChannel.id,
        workspaceId: activeWorkspace.id,
        senderId: responder.id,
        body: buildContextualTeammateReply({
          userText: body,
          currentUserFirstName,
          channel: targetChannel,
          linkedTaskTitle,
          mentionedResponder: Boolean(mentionedResponder),
        }),
        incrementUnreadIfInactive: true,
      });
      replyTimersRef.current.delete(timer);
    }, 1500);

    replyTimersRef.current.add(timer);
  };

  return (
    <section
      aria-label="گفتگوی تیمی"
      className="flex h-[calc(100dvh-230px)] min-h-[500px] w-full flex-col gap-3.5 md:h-[calc(100dvh-160px)] lg:h-[calc(100dvh-150px)] lg:flex-row lg:gap-4"
    >
      {/* Right Pane (Desktop) / Main List View (Mobile): Channels & Direct Messages */}
      <div
        className={cn(
          "h-full min-h-0 w-full shrink-0 lg:block lg:w-[300px] xl:w-[325px]",
          mobilePane === "conversation" ? "hidden lg:block" : "block"
        )}
      >
        <ChatSidebarPanel onSelectChannel={handleSelectChannelFromList} />
      </div>

      {/* Left Main Pane (Desktop) / Full-Screen Slide-in View (Mobile): Active Conversation */}
      <div
        className={cn(
          "h-full min-h-0 min-w-0 flex-1 lg:flex lg:flex-col",
          mobilePane === "list" ? "hidden lg:flex" : "flex flex-col"
        )}
      >
        {activeChannel ? (
          <GlassCard
            variant="frosted"
            edgeGlint="prism-left"
            className="flex h-full min-h-0 flex-col overflow-hidden p-0"
          >
            {/* Chat Glass Header */}
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-white/14 bg-[#141d3a]/48 px-3.5 py-3 backdrop-blur-2xl sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                {/* Mobile Back Button (→) to return to Channels List */}
                <button
                  type="button"
                  onClick={() => setMobilePane("list")}
                  aria-label="بازگشت به فهرست کانال‌ها"
                  className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/18 active:scale-95 lg:hidden"
                >
                  <ArrowRight className="h-5 w-5" />
                </button>

                {activeChannel.type === "dm" && dmPartner ? (
                  <MemberAvatar user={dmPartner} size="md" showPresence />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-cyan-200/45 bg-gradient-to-br from-cyan-300/25 to-purple-400/25 text-cyan-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
                    <Hash className="h-5 w-5" />
                  </span>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="truncate text-sm font-extrabold text-white sm:text-base">
                      {activeChannel.type === "group"
                        ? `# ${activeChannel.name}`
                        : dmPartner?.name ?? activeChannel.name}
                    </h2>
                    {activeChannel.type === "group" && (
                      <span className="hidden rounded-full border border-emerald-300/35 bg-emerald-400/15 px-2 py-0.5 text-[10px] font-bold text-emerald-100 sm:inline-flex">
                        زنده
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[11px] font-medium text-white/65">
                    {activeChannel.type === "group"
                      ? `${toPersianDigits(channelMembers.length)} عضو، ${toPersianDigits(onlineMembersCount)} نفر آنلاین`
                      : dmPartner?.roleTitle ?? "گفتگوی خصوصی"}
                  </p>
                </div>
              </div>

              {/* Overlapping Avatars, Invite Link Toggle & Pinned Counter */}
              <div className="flex shrink-0 items-center gap-2">
                {activeChannel.type === "group" && (
                  <button
                    type="button"
                    onClick={() => setInviteOpen((prev) => !prev)}
                    aria-expanded={inviteOpen}
                    className={cn(
                      "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-all active:scale-95",
                      inviteOpen
                        ? "border-cyan-200/65 bg-cyan-300/24 text-white shadow-[0_0_14px_rgba(103,232,249,0.3)]"
                        : "border-cyan-200/35 bg-cyan-300/14 text-cyan-100 hover:border-cyan-200/60 hover:bg-cyan-300/22"
                    )}
                  >
                    <UserPlus className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">دعوت به گروه</span>
                  </button>
                )}

                {pinnedMessages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPinsExpanded((prev) => !prev)}
                    className={cn(
                      "inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-all active:scale-95",
                      pinsExpanded
                        ? "border-amber-200/60 bg-amber-300/22 text-amber-50"
                        : "border-white/18 bg-white/10 text-white/85 hover:border-amber-200/40 hover:bg-white/16"
                    )}
                  >
                    <Pin className="h-3.5 w-3.5 text-amber-200" />
                    <span className="hidden sm:inline">پین‌شده</span>
                    <span className="rounded-full bg-white/16 px-1.5 py-0.2 text-[10px]">
                      {toPersianDigits(pinnedMessages.length)}
                    </span>
                    {pinsExpanded ? (
                      <ChevronUp className="h-3 w-3" />
                    ) : (
                      <ChevronDown className="h-3 w-3" />
                    )}
                  </button>
                )}

                {channelMembers.length > 0 && (
                  <div className="hidden sm:block">
                    <AvatarStack users={channelMembers} max={4} size="sm" />
                  </div>
                )}
              </div>
            </header>

            {/* Collapsible Group Invite Link Panel */}
            <AnimatePresence initial={false}>
              {inviteOpen && activeChannel.type === "group" && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  className="shrink-0 overflow-hidden border-b border-cyan-200/25 bg-gradient-to-l from-cyan-400/14 via-[#141e3c]/85 to-purple-500/16 backdrop-blur-xl"
                >
                  <div className="flex flex-col gap-2.5 px-4 py-3 sm:px-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 text-xs font-extrabold text-cyan-100">
                        <Link2 className="h-3.5 w-3.5 text-cyan-200" />
                        <span>
                          لینک دعوت مستقیم به «{inviteTargetWorkspace.name}»
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => setInviteOpen(false)}
                        aria-label="بستن پنل دعوت"
                        className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg bg-white/10 text-white/70 hover:bg-white/20 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <code
                        dir="ltr"
                        className="min-w-0 flex-1 truncate rounded-xl border border-white/16 bg-[#0f1730]/70 px-3 py-2 text-[11px] text-cyan-100"
                      >
                        {chatInviteUrl}
                      </code>

                      <button
                        type="button"
                        onClick={handleCopyChatInvite}
                        className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-200/55 bg-cyan-300/22 px-3 text-[11px] font-bold text-white transition-all hover:bg-cyan-300/32 active:scale-95"
                      >
                        {inviteCopied ? (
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

                      <button
                        type="button"
                        onClick={handleTestChatInviteGuest}
                        className="inline-flex min-h-[36px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-purple-200/45 bg-purple-400/20 px-3 text-[11px] font-bold text-purple-100 transition-all hover:bg-purple-400/30 active:scale-95"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>تست لینک دعوت (حالت مهمان)</span>
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Collapsible Pinned Messages Bar */}
            {pinnedMessages.length > 0 && (
              <div className="shrink-0 border-b border-white/12 bg-amber-300/[0.08] backdrop-blur-xl">
                {!pinsExpanded ? (
                  <button
                    type="button"
                    onClick={() =>
                      handleJumpToMessage(
                        pinnedMessages[pinnedMessages.length - 1].id
                      )
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-2 text-right transition-colors hover:bg-white/[0.06]"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <Pin className="h-3.5 w-3.5 shrink-0 text-amber-200" />
                      <span className="shrink-0 text-[11px] font-bold text-amber-100">
                        پیام پین‌شده:
                      </span>
                      <span className="truncate text-xs text-white/80">
                        {pinnedMessages[pinnedMessages.length - 1].body}
                      </span>
                    </div>
                    {pinnedMessages.length > 1 && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setPinsExpanded(true);
                        }}
                        className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white/80 hover:bg-white/20"
                      >
                        +{toPersianDigits(pinnedMessages.length - 1)} مورد دیگر
                      </span>
                    )}
                  </button>
                ) : (
                  <div className="max-h-36 space-y-1.5 overflow-y-auto px-4 py-2.5">
                    {pinnedMessages.map((pinMsg) => {
                      const pinSender = usersById[pinMsg.senderId];
                      return (
                        <button
                          key={pinMsg.id}
                          type="button"
                          onClick={() => {
                            handleJumpToMessage(pinMsg.id);
                            setPinsExpanded(false);
                          }}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-amber-200/25 bg-[#121b38]/60 px-3 py-1.5 text-right transition-colors hover:border-amber-200/50 hover:bg-[#172346]/75"
                        >
                          <div className="min-w-0">
                            <span className="text-[10px] font-bold text-amber-200">
                              {pinSender?.name ?? "عضو تیم"} •{" "}
                              {toPersianDigits(pinMsg.timeLabel)}
                            </span>
                            <p className="truncate text-xs text-white/85">
                              {pinMsg.body}
                            </p>
                          </div>
                          <Pin className="h-3.5 w-3.5 shrink-0 text-amber-200" />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Scrollable Messages Feed */}
            <div className="no-scrollbar flex-1 space-y-4 overflow-y-auto px-3.5 py-4 sm:px-5">
              {/* Channel Welcome Banner */}
              <div className="mx-auto max-w-md rounded-2xl border border-white/14 bg-white/[0.06] px-4 py-3 text-center backdrop-blur-md">
                <div className="mx-auto mb-1.5 flex h-9 w-9 items-center justify-center rounded-xl border border-cyan-200/35 bg-cyan-300/16 text-cyan-100">
                  <Sparkles className="h-4 w-4" />
                </div>
                <p className="text-xs font-extrabold text-white">
                  {activeChannel.type === "group"
                    ? `به کانال «# ${activeChannel.name}» خوش آمدید`
                    : `شروع گفتگوی مستقیم با ${dmPartner?.name ?? activeChannel.name}`}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-white/60">
                  {activeChannel.description ??
                    "از @ برای منشن کردن هم‌تیمی‌ها، از # برای پیوست تسک تعاملی و از دکمه «+ تبدیل به کار» روی هر پیام استفاده کنید."}
                </p>
              </div>

              {channelMessages.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-8 text-center text-white/55">
                  <MessageSquareText className="mb-2 h-8 w-8 text-cyan-200/50" />
                  <p className="text-xs font-semibold">
                    هنوز پیامی ارسال نشده است. اولین پیام را بنویسید!
                  </p>
                </div>
              ) : (
                channelMessages.map((msg) => (
                  <ChatMessageBubble
                    key={msg.id}
                    message={msg}
                    replyToMessage={
                      msg.replyToId ? messageMap.get(msg.replyToId) : undefined
                    }
                    isHighlighted={highlightedMsgId === msg.id}
                    onReply={(m) => setReplyTo(m)}
                    onJumpToMessage={handleJumpToMessage}
                  />
                ))
              )}

              {/* Live Animated Teammate Typing Indicator */}
              <AnimatePresence>
                {typingUser && (
                  <motion.div
                    key="typing-indicator"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.18 }}
                    className="flex w-full justify-end"
                  >
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-cyan-200/30 bg-white/10 px-3 py-2 backdrop-blur-xl">
                      <span className="flex items-center gap-1">
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            animate={{
                              y: [0, -4, 0],
                              opacity: [0.45, 1, 0.45],
                            }}
                            transition={{
                              duration: 0.8,
                              repeat: Infinity,
                              delay: dot * 0.16,
                            }}
                            className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_rgba(103,232,249,0.9)]"
                          />
                        ))}
                      </span>
                      <span className="text-[11px] font-semibold text-cyan-100">
                        {typingUser.name} در حال نوشتن...
                      </span>
                      <MemberAvatar user={typingUser} size="xs" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={feedEndRef} />
            </div>

            {/* Bottom Glass Composer */}
            <ChatComposer
              channelName={
                activeChannel.type === "group"
                  ? `# ${activeChannel.name}`
                  : dmPartner?.name ?? activeChannel.name
              }
              replyTo={replyTo}
              onClearReply={() => setReplyTo(null)}
              onSend={handleSend}
            />
          </GlassCard>
        ) : null}
      </div>
    </section>
  );
}
