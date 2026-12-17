"use client";

import { Fragment, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CheckCheck,
  ListPlus,
  MoreHorizontal,
  Pencil,
  Pin,
  Reply,
  Trash2,
  X,
} from "lucide-react";
import { MemberAvatar } from "@/components/ui";
import { ROLE_LABELS } from "@/data/seed";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import { useChatStore, useUIStore, useWorkspaceStore } from "@/store";
import type { ChatMessage, EntityId, User } from "@/types/schema";
import { EmbeddedTaskCard } from "./EmbeddedTaskCard";

export const QUICK_CHAT_REACTIONS = ["👍", "🔥", "✅", "❤️", "👀"] as const;

interface ChatMessageBubbleProps {
  message: ChatMessage;
  replyToMessage?: ChatMessage;
  isHighlighted?: boolean;
  onReply: (message: ChatMessage) => void;
  onJumpToMessage?: (messageId: EntityId) => void;
}

/**
 * Highlights `@mentions` inline with a luminous cyan pill while keeping regular text clean.
 */
function renderMessageBody(body: string) {
  const parts = body.split(/(@[\u0600-\u06FFa-zA-Z0-9_]+)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("@") && part.length > 1) {
      return (
        <span
          key={idx}
          className="mx-0.5 inline-block rounded-md border border-cyan-200/35 bg-cyan-300/20 px-1.5 py-0.2 font-bold text-cyan-100"
        >
          {part}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

/**
 * Extracts mentioned teammate IDs + message sender ID so converting a message to a task
 * pre-selects the relevant people as assignees.
 */
function extractMentionedAssigneeIds(
  body: string,
  senderId: EntityId,
  usersById: Record<string, User>
): EntityId[] {
  const ids = new Set<EntityId>([senderId]);
  const matches = body.match(/@([\u0600-\u06FFa-zA-Z0-9_]+)/g);
  if (matches) {
    const allUsers = Object.values(usersById);
    for (const rawMention of matches) {
      const token = rawMention.slice(1).toLowerCase();
      const matched = allUsers.find((u) => {
        const firstName = u.name.split(" ")[0]?.toLowerCase() ?? "";
        return (
          firstName === token ||
          u.name.toLowerCase().includes(token)
        );
      });
      if (matched) {
        ids.add(matched.id);
      }
    }
  }
  return Array.from(ids);
}

export function ChatMessageBubble({
  message,
  replyToMessage,
  isHighlighted = false,
  onReply,
  onJumpToMessage,
}: ChatMessageBubbleProps) {
  const [actionsOpen, setActionsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editDraft, setEditDraft] = useState(message.body);

  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const usersById = useWorkspaceStore((s) => s.usersById);

  const toggleReaction = useChatStore((s) => s.toggleReaction);
  const togglePinMessage = useChatStore((s) => s.togglePinMessage);
  const editMessage = useChatStore((s) => s.editMessage);
  const deleteMessage = useChatStore((s) => s.deleteMessage);

  const openCreateTaskModal = useUIStore((s) => s.openCreateTaskModal);
  const showToast = useUIStore((s) => s.showToast);

  const isOwn = message.senderId === currentUser.id;
  const sender = usersById[message.senderId];
  const replySender = replyToMessage
    ? usersById[replyToMessage.senderId]
    : undefined;

  const handleConvertToTask = () => {
    const cleanTitle = message.body
      .replace(/@[\u0600-\u06FFa-zA-Z0-9_]+/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 96);

    const assigneeIds = extractMentionedAssigneeIds(
      message.body,
      message.senderId,
      usersById
    );

    openCreateTaskModal(undefined, {
      title: cleanTitle || message.body.slice(0, 96),
      assigneeIds,
    });
    setActionsOpen(false);
  };

  const handleSaveEdit = () => {
    const trimmed = editDraft.trim();
    if (!trimmed) return;
    editMessage(message.id, trimmed);
    setIsEditing(false);
    setActionsOpen(false);
    showToast("پیام ویرایش شد", "info");
  };

  const handleDelete = () => {
    deleteMessage(message.id);
    setActionsOpen(false);
    showToast("پیام حذف شد", "info");
  };

  const handlePin = () => {
    const nextPinned = !message.isPinned;
    togglePinMessage(message.id);
    setActionsOpen(false);
    showToast(
      nextPinned ? "پیام در بالای گفتگو پین شد" : "پین پیام برداشته شد",
      "info"
    );
  };

  const handleReact = (emoji: string) => {
    toggleReaction(message.id, emoji, currentUser.id);
    setActionsOpen(false);
  };

  // System join / announcement pill (e.g. teammate joined via invite link)
  if (message.isSystem) {
    return (
      <motion.div
        id={`chat-msg-${message.id}`}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.22 }}
        className="flex w-full justify-center py-1"
      >
        <div className="inline-flex max-w-[92%] flex-wrap items-center justify-center gap-2 rounded-full border border-cyan-200/38 bg-gradient-to-l from-cyan-400/18 via-sky-400/14 to-purple-400/18 px-4 py-1.5 text-center shadow-[0_6px_20px_-6px_rgba(103,232,249,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] backdrop-blur-xl">
          {sender && <MemberAvatar user={sender} size="xs" />}
          <span className="text-xs font-bold text-white/95">
            {message.body}
          </span>
          <span className="text-[10px] font-medium text-cyan-100/75">
            {toPersianDigits(message.timeLabel)}
          </span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      id={`chat-msg-${message.id}`}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={cn(
        "group relative flex w-full flex-col",
        // In RTL flex-col: items-start = visual RIGHT (outgoing), items-end = visual LEFT (incoming)
        isOwn ? "items-start" : "items-end"
      )}
    >
      <div
        className={cn(
          "flex max-w-[92%] items-end gap-2 sm:max-w-[82%] xl:max-w-[74%]",
          isOwn ? "flex-row" : "flex-row-reverse"
        )}
      >
        {/* Incoming Teammate Avatar */}
        {!isOwn && (
          <MemberAvatar
            user={sender}
            size="sm"
            showPresence
            className="mb-1 shrink-0"
          />
        )}

        <div className="min-w-0 flex-1">
          {/* Bubble Card */}
          <div
            className={cn(
              "relative rounded-2xl border px-3.5 py-2.5 backdrop-blur-xl transition-all",
              isOwn
                ? "rounded-br-md border-cyan-200/45 bg-gradient-to-br from-cyan-400/26 via-sky-400/20 to-purple-500/32 text-white shadow-[0_12px_30px_-12px_rgba(103,232,249,0.42),inset_0_1px_0_rgba(255,255,255,0.45)]"
                : "rounded-bl-md border-white/22 bg-white/10 text-white shadow-[0_12px_28px_-12px_rgba(8,12,28,0.55),inset_0_1px_0_rgba(255,255,255,0.28)]",
              isHighlighted &&
                "ring-2 ring-cyan-300/85 ring-offset-2 ring-offset-[#151e3a]"
            )}
          >
            {/* Header Row (Incoming: Name + Role + Pin | Outgoing: Pin + Touch Actions Toggle) */}
            <div className="mb-1 flex items-center justify-between gap-2">
              {!isOwn ? (
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <span className="truncate text-xs font-extrabold text-white">
                    {sender?.name ?? "عضو تیم"}
                  </span>
                  {sender && (
                    <span className="rounded-full border border-white/18 bg-white/10 px-2 py-0.5 text-[9px] font-semibold text-cyan-100/90">
                      {ROLE_LABELS[sender.role]}
                    </span>
                  )}
                </div>
              ) : (
                <span className="text-[10px] font-bold text-cyan-100/85">
                  شما
                </span>
              )}

              <div className="flex shrink-0 items-center gap-1">
                {message.isPinned && (
                  <span
                    title="پیام پین‌شده"
                    className="inline-flex items-center gap-0.5 rounded-full border border-amber-200/40 bg-amber-300/18 px-1.5 py-0.5 text-[9px] font-bold text-amber-100"
                  >
                    <Pin className="h-2.5 w-2.5" />
                    <span className="hidden sm:inline">پین‌شده</span>
                  </span>
                )}

                {/* Always-accessible actions toggle (especially helpful on mobile & touchscreens) */}
                <button
                  type="button"
                  onClick={() => setActionsOpen((prev) => !prev)}
                  aria-label="گزینه‌های پیام"
                  aria-expanded={actionsOpen}
                  className={cn(
                    "flex h-6 w-6 cursor-pointer items-center justify-center rounded-lg border border-transparent text-white/60 transition-all hover:border-white/20 hover:bg-white/14 hover:text-white",
                    actionsOpen &&
                      "border-cyan-200/45 bg-cyan-300/20 text-white"
                  )}
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Quoted Reply Block */}
            {replyToMessage && (
              <button
                type="button"
                onClick={() => onJumpToMessage?.(replyToMessage.id)}
                className="mb-2 flex w-full cursor-pointer flex-col gap-0.5 rounded-xl border border-white/14 border-r-2 border-r-cyan-300 bg-black/22 px-2.5 py-1.5 text-right transition-colors hover:bg-black/30"
              >
                <span className="text-[10px] font-bold text-cyan-200">
                  پاسخ به {replySender?.name ?? "عضو تیم"}
                </span>
                <span className="line-clamp-1 text-[11px] text-white/70">
                  {replyToMessage.body}
                </span>
              </button>
            )}

            {/* Message Body OR Inline Edit Input */}
            {isEditing ? (
              <div className="space-y-2 py-1">
                <textarea
                  value={editDraft}
                  onChange={(e) => setEditDraft(e.target.value)}
                  rows={2}
                  autoFocus
                  className="w-full resize-none rounded-xl border border-cyan-200/50 bg-[#101830]/80 p-2 text-base text-white focus:outline-none md:text-xs"
                />
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleSaveEdit}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-cyan-200/60 bg-cyan-300/25 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-cyan-300/35"
                  >
                    <Check className="h-3 w-3" />
                    <span>ذخیره</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setEditDraft(message.body);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/18 bg-white/10 px-2.5 py-1 text-[11px] text-white/75 hover:bg-white/16"
                  >
                    <X className="h-3 w-3" />
                    <span>انصراف</span>
                  </button>
                </div>
              </div>
            ) : (
              <p className="whitespace-pre-wrap break-words text-[13px] leading-relaxed text-white/95">
                {renderMessageBody(message.body)}
              </p>
            )}

            {/* Embedded Interactive Task Card */}
            {message.linkedTaskId && (
              <EmbeddedTaskCard taskId={message.linkedTaskId} />
            )}

            {/* Footer Meta: Timestamp + Edited Indicator + Read Receipt */}
            <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[10px] text-white/55">
              {message.isEdited && <span>(ویرایش شده)</span>}
              <span>{toPersianDigits(message.timeLabel)}</span>
              {isOwn && (
                <CheckCheck
                  aria-label="خوانده شده"
                  className={cn(
                    "h-3.5 w-3.5",
                    message.isRead ? "text-cyan-200" : "text-white/45"
                  )}
                />
              )}
            </div>
          </div>

          {/* Floating Interactive Action Bar (Desktop hover OR Mobile tap toggle) */}
          <AnimatePresence initial={false}>
            <div
              className={cn(
                "mt-1.5 flex flex-wrap items-center gap-1 transition-all duration-150",
                isOwn ? "justify-start" : "justify-end",
                actionsOpen
                  ? "pointer-events-auto opacity-100"
                  : "hidden lg:flex lg:pointer-events-none lg:opacity-0 lg:group-hover:pointer-events-auto lg:group-hover:opacity-100 lg:group-focus-within:pointer-events-auto lg:group-focus-within:opacity-100"
              )}
            >
              {/* Quick Emoji Picker Pill */}
              <div className="flex items-center gap-0.5 rounded-full border border-white/20 bg-[#151e3b]/88 px-1.5 py-0.5 shadow-lg backdrop-blur-xl">
                {QUICK_CHAT_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleReact(emoji)}
                    aria-label={`واکنش ${emoji}`}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-sm transition-transform hover:scale-125 hover:bg-white/14 active:scale-95"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              {/* Convert Message to Task CTA */}
              <button
                type="button"
                onClick={handleConvertToTask}
                className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border border-cyan-200/45 bg-gradient-to-l from-cyan-300/22 to-purple-400/22 px-2.5 py-1 text-[11px] font-bold text-cyan-50 shadow-md backdrop-blur-xl transition-all hover:border-cyan-200/75 hover:brightness-110 active:scale-95"
              >
                <ListPlus className="h-3.5 w-3.5 text-cyan-200" />
                <span>+ تبدیل به کار</span>
              </button>

              {/* Reply */}
              <button
                type="button"
                onClick={() => {
                  onReply(message);
                  setActionsOpen(false);
                }}
                aria-label="پاسخ به پیام"
                className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border border-white/18 bg-[#151e3b]/85 px-2.5 py-1 text-[11px] font-medium text-white/85 backdrop-blur-xl transition-colors hover:border-white/35 hover:text-white active:scale-95"
              >
                <Reply className="h-3 w-3" />
                <span>پاسخ</span>
              </button>

              {/* Pin / Unpin */}
              <button
                type="button"
                onClick={handlePin}
                aria-label={message.isPinned ? "برداشتن پین" : "پین کردن پیام"}
                className={cn(
                  "inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-xl transition-colors active:scale-95",
                  message.isPinned
                    ? "border-amber-200/50 bg-amber-300/20 text-amber-100"
                    : "border-white/18 bg-[#151e3b]/85 text-white/85 hover:border-white/35 hover:text-white"
                )}
              >
                <Pin className="h-3 w-3" />
                <span>{message.isPinned ? "برداشتن پین" : "پین"}</span>
              </button>

              {/* Own Message Edit & Delete */}
              {isOwn && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setEditDraft(message.body);
                      setIsEditing(true);
                      setActionsOpen(false);
                    }}
                    aria-label="ویرایش پیام"
                    className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border border-white/18 bg-[#151e3b]/85 px-2 py-1 text-[11px] text-white/80 backdrop-blur-xl hover:border-white/35 hover:text-white"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    aria-label="حذف پیام"
                    className="inline-flex min-h-[30px] cursor-pointer items-center gap-1 rounded-full border border-rose-300/30 bg-rose-500/15 px-2 py-1 text-[11px] text-rose-200 backdrop-blur-xl hover:border-rose-300/60 hover:bg-rose-500/25"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </>
              )}
            </div>
          </AnimatePresence>

          {/* Existing Emoji Reaction Pills Below Bubble */}
          {message.reactions.length > 0 && (
            <div
              className={cn(
                "mt-1.5 flex flex-wrap items-center gap-1.5",
                isOwn ? "justify-start" : "justify-end"
              )}
            >
              {message.reactions.map((reaction) => {
                const hasReacted = reaction.userIds.includes(currentUser.id);
                const reactorNames = reaction.userIds
                  .map((id) => usersById[id]?.name ?? "عضو")
                  .join("، ");
                return (
                  <button
                    key={reaction.emoji}
                    type="button"
                    title={reactorNames}
                    onClick={() =>
                      toggleReaction(message.id, reaction.emoji, currentUser.id)
                    }
                    className={cn(
                      "inline-flex min-h-[26px] cursor-pointer items-center gap-1 rounded-full border px-2 py-0.5 text-xs backdrop-blur-md transition-all active:scale-90",
                      hasReacted
                        ? "border-cyan-200/65 bg-cyan-300/24 text-white shadow-[0_0_12px_rgba(103,232,249,0.3)]"
                        : "border-white/18 bg-white/10 text-white/85 hover:border-white/35 hover:bg-white/16"
                    )}
                  >
                    <span>{reaction.emoji}</span>
                    <span className="text-[11px] font-bold">
                      {toPersianDigits(reaction.userIds.length)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
