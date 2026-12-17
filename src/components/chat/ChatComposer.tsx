"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AtSign,
  CheckCircle2,
  Circle,
  Hash,
  Reply,
  Search,
  Send,
  Smile,
  X,
} from "lucide-react";
import { MemberAvatar, StatusBadge } from "@/components/ui";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import { useTasksStore, useWorkspaceStore } from "@/store";
import type { ChatMessage, EntityId, Task, User } from "@/types/schema";

const COMPOSER_EMOJIS = [
  "👍",
  "🔥",
  "✅",
  "❤️",
  "👀",
  "🎉",
  "🚀",
  "💡",
  "👏",
  "🙌",
  "⚡",
  "🎯",
  "📌",
  "💬",
  "☀️",
  "😎",
  "🤝",
  "✨",
] as const;

type ActivePopup = "mention" | "task" | "emoji" | null;

interface ChatComposerProps {
  channelName: string;
  replyTo: ChatMessage | null;
  onClearReply: () => void;
  onSend: (payload: { body: string; linkedTaskId: EntityId | null }) => void;
}

export function ChatComposer({
  channelName,
  replyTo,
  onClearReply,
  onSend,
}: ChatComposerProps) {
  const [text, setText] = useState("");
  const [linkedTaskId, setLinkedTaskId] = useState<EntityId | null>(null);
  const [activePopup, setActivePopup] = useState<ActivePopup>(null);
  const [mentionFilter, setMentionFilter] = useState("");
  const [taskFilter, setTaskFilter] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const currentUser = useWorkspaceStore((s) => s.getCurrentUser());
  const usersById = useWorkspaceStore((s) => s.usersById);
  const tasks = useTasksStore((s) => s.tasks);

  const teammates = useMemo(
    () => Object.values(usersById).filter((u) => u.id !== currentUser.id),
    [usersById, currentUser.id]
  );

  const linkedTask = useMemo(
    () => (linkedTaskId ? tasks.find((t) => t.id === linkedTaskId) : undefined),
    [tasks, linkedTaskId]
  );

  const replySender = replyTo ? usersById[replyTo.senderId] : undefined;

  const filteredMentions = useMemo(() => {
    const q = mentionFilter.trim().toLowerCase();
    if (!q) return teammates;
    return teammates.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.roleTitle?.toLowerCase().includes(q)
    );
  }, [teammates, mentionFilter]);

  const filteredTasks = useMemo(() => {
    const q = taskFilter.trim().toLowerCase();
    const sorted = [...tasks].sort((a, b) => {
      if (a.status === "done" && b.status !== "done") return 1;
      if (a.status !== "done" && b.status === "done") return -1;
      return 0;
    });
    if (!q) return sorted.slice(0, 10);
    return sorted
      .filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      )
      .slice(0, 10);
  }, [tasks, taskFilter]);

  // Auto-resize textarea height smoothly up to 120px
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [text]);

  // Focus composer when user initiates a reply
  useEffect(() => {
    if (replyTo) {
      textareaRef.current?.focus();
    }
  }, [replyTo]);

  const handleTextChange = (nextValue: string) => {
    setText(nextValue);

    // Detect `@mention` trigger at the end of the text
    const mentionMatch = nextValue.match(/(?:^|\s)@([\u0600-\u06FFa-zA-Z0-9_]*)$/);
    if (mentionMatch) {
      setMentionFilter(mentionMatch[1] ?? "");
      setActivePopup("mention");
      return;
    }

    // Detect `#task` trigger at the end of the text
    const taskMatch = nextValue.match(/(?:^|\s)#([\u0600-\u06FFa-zA-Z0-9_\s]{0,24})$/);
    if (taskMatch) {
      setTaskFilter(taskMatch[1]?.trim() ?? "");
      setActivePopup("task");
      return;
    }

    if (activePopup === "mention" || activePopup === "task") {
      setActivePopup(null);
    }
  };

  const handleSelectMention = (member: User) => {
    const firstName = member.name.split(" ")[0] ?? member.name;
    const replaced = text.replace(
      /(?:^|\s)@[\u0600-\u06FFa-zA-Z0-9_]*$/,
      (match) => `${match.startsWith(" ") ? " " : ""}@${firstName} `
    );

    const nextText =
      replaced !== text
        ? replaced
        : `${text}${text && !text.endsWith(" ") ? " " : ""}@${firstName} `;

    setText(nextText);
    setMentionFilter("");
    setActivePopup(null);
    textareaRef.current?.focus();
  };

  const handleSelectTask = (task: Task) => {
    setLinkedTaskId(task.id);
    // Clean any trailing `#query` trigger text
    const cleaned = text.replace(/(?:^|\s)#[\u0600-\u06FFa-zA-Z0-9_\s]{0,24}$/, "");
    setText(cleaned);
    setTaskFilter("");
    setActivePopup(null);
    textareaRef.current?.focus();
  };

  const handleInsertEmoji = (emoji: string) => {
    setText((prev) => `${prev}${emoji}`);
    setActivePopup(null);
    textareaRef.current?.focus();
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = text.trim();
    if (!trimmed && !linkedTaskId) return;

    const finalBody =
      trimmed ||
      (linkedTask ? `پیگیری روی تسک «${linkedTask.title}»:` : "");

    onSend({ body: finalBody, linkedTaskId });
    setText("");
    setLinkedTaskId(null);
    setActivePopup(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Escape" && activePopup) {
      e.preventDefault();
      setActivePopup(null);
      return;
    }
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const canSend = Boolean(text.trim() || linkedTaskId);

  return (
    <div className="relative border-t border-white/14 bg-[#121a35]/52 p-2.5 backdrop-blur-2xl sm:p-3.5">
      {/* Floating Popups: @Mention, #Task Picker, or Emoji Picker */}
      <AnimatePresence>
        {activePopup === "mention" && (
          <motion.div
            key="mention-popup"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="glass-refraction-border absolute right-3 bottom-full left-3 z-30 mb-2 max-w-sm rounded-2xl bg-[#151e3d]/94 p-2 shadow-[0_20px_48px_-12px_rgba(4,8,24,0.85)] backdrop-blur-2xl"
          >
            <div className="mb-1.5 flex items-center justify-between px-2 py-1">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-200">
                <AtSign className="h-3.5 w-3.5" />
                <span>منشن کردن هم‌تیمی</span>
              </span>
              <button
                type="button"
                onClick={() => setActivePopup(null)}
                aria-label="بستن"
                className="cursor-pointer rounded-lg p-1 text-white/55 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="max-h-48 space-y-1 overflow-y-auto">
              {filteredMentions.length === 0 ? (
                <p className="px-3 py-2 text-center text-xs text-white/50">
                  عضوی با این نام پیدا نشد.
                </p>
              ) : (
                filteredMentions.map((member) => (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => handleSelectMention(member)}
                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-2.5 py-2 text-right transition-colors hover:bg-white/12"
                  >
                    <MemberAvatar user={member} size="sm" showPresence />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-white">
                        {member.name}
                      </p>
                      {member.roleTitle && (
                        <p className="truncate text-[10px] text-white/55">
                          {member.roleTitle}
                        </p>
                      )}
                    </div>
                    <span className="rounded-md bg-cyan-300/18 px-1.5 py-0.5 text-[10px] font-bold text-cyan-100">
                      @{member.name.split(" ")[0]}
                    </span>
                  </button>
                ))
              )}
            </div>
          </motion.div>
        )}

        {activePopup === "task" && (
          <motion.div
            key="task-popup"
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            className="glass-refraction-border absolute right-3 bottom-full left-3 z-30 mb-2 max-w-md rounded-2xl bg-[#151e3d]/95 p-2.5 shadow-[0_20px_48px_-12px_rgba(4,8,24,0.88)] backdrop-blur-2xl"
          >
            <div className="mb-2 flex items-center justify-between gap-2 px-1">
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-200">
                <Hash className="h-3.5 w-3.5" />
                <span>پیوست کارت تعاملی تسک در گفتگو</span>
              </span>
              <button
                type="button"
                onClick={() => setActivePopup(null)}
                aria-label="بستن"
                className="cursor-pointer rounded-lg p-1 text-white/55 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="relative mb-2">
              <Search className="pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-white/45" />
              <input
                type="text"
                value={taskFilter}
                onChange={(e) => setTaskFilter(e.target.value)}
                placeholder="جستجو در کارها برای پیوست..."
                className="h-8 w-full rounded-xl border border-white/16 bg-white/8 pr-8 pl-3 text-base text-white placeholder:text-white/45 focus:border-cyan-300/60 focus:outline-none md:text-xs"
              />
            </div>

            <div className="no-scrollbar max-h-56 space-y-1 overflow-y-auto">
              {filteredTasks.length === 0 ? (
                <p className="py-3 text-center text-xs text-white/50">
                  کاری مطابق جستجو پیدا نشد.
                </p>
              ) : (
                filteredTasks.map((task) => {
                  const isDone = task.status === "done";
                  return (
                    <button
                      key={task.id}
                      type="button"
                      onClick={() => handleSelectTask(task)}
                      className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-transparent bg-white/[0.04] px-2.5 py-2 text-right transition-all hover:border-cyan-200/35 hover:bg-white/12"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-300" />
                        ) : (
                          <Circle className="h-4 w-4 shrink-0 text-cyan-200/70" />
                        )}
                        <div className="min-w-0">
                          <p
                            className={cn(
                              "truncate text-xs font-bold text-white",
                              isDone && "text-white/55 line-through"
                            )}
                          >
                            {task.title}
                          </p>
                          <p className="text-[10px] text-white/50">
                            {task.category}
                            {task.time ? ` • ${toPersianDigits(task.time)}` : ""}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={task.status} />
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}

        {activePopup === "emoji" && (
          <motion.div
            key="emoji-popup"
            initial={{ opacity: 0, y: 10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.15 }}
            className="glass-refraction-border absolute right-3 bottom-full z-30 mb-2 w-64 rounded-2xl bg-[#151e3d]/95 p-2.5 shadow-[0_20px_48px_-12px_rgba(4,8,24,0.85)] backdrop-blur-2xl"
          >
            <div className="mb-1.5 flex items-center justify-between px-1">
              <span className="text-[11px] font-bold text-white/75">
                انتخاب ایموجی
              </span>
              <button
                type="button"
                onClick={() => setActivePopup(null)}
                aria-label="بستن"
                className="cursor-pointer rounded-lg p-0.5 text-white/55 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {COMPOSER_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => handleInsertEmoji(emoji)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-lg transition-transform hover:scale-115 hover:bg-white/14 active:scale-95"
                >
                  {emoji}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Reply Preview Strip */}
      <AnimatePresence initial={false}>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 rounded-xl border border-cyan-200/35 border-r-2 border-r-cyan-300 bg-cyan-300/12 px-3 py-1.5">
              <div className="flex min-w-0 items-center gap-2">
                <Reply className="h-3.5 w-3.5 shrink-0 text-cyan-200" />
                <div className="min-w-0">
                  <p className="text-[10px] font-bold text-cyan-100">
                    پاسخ به {replySender?.name ?? "عضو تیم"}
                  </p>
                  <p className="truncate text-[11px] text-white/75">
                    {replyTo.body}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClearReply}
                aria-label="لغو پاسخ"
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white/75 hover:bg-white/22 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Attached Task Preview Strip */}
      <AnimatePresence initial={false}>
        {linkedTask && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: "auto", marginBottom: 8 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            className="overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 rounded-xl border border-purple-200/40 bg-purple-400/16 px-3 py-1.5">
              <div className="flex min-w-0 items-center gap-2">
                <Hash className="h-3.5 w-3.5 shrink-0 text-cyan-200" />
                <span className="truncate text-xs font-bold text-white">
                  {linkedTask.title}
                </span>
                <StatusBadge status={linkedTask.status} className="hidden sm:inline-flex" />
              </div>
              <button
                type="button"
                onClick={() => setLinkedTaskId(null)}
                aria-label="حذف تسک پیوست‌شده"
                className="flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white/75 hover:bg-white/22 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Composer Input Box */}
      <form
        onSubmit={handleSubmit}
        className="flex items-end gap-2 rounded-2xl border border-white/20 bg-white/10 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.24)] backdrop-blur-xl focus-within:border-cyan-200/55"
      >
        {/* Left-of-Input / Right-in-RTL Quick Tools */}
        <div className="flex shrink-0 items-center gap-1 pb-0.5">
          <button
            type="button"
            onClick={() =>
              setActivePopup((prev) => (prev === "emoji" ? null : "emoji"))
            }
            aria-label="انتخاب ایموجی"
            title="ایموجی"
            className={cn(
              "flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/14 hover:text-white",
              activePopup === "emoji" && "bg-cyan-300/20 text-cyan-100"
            )}
          >
            <Smile className="h-[19px] w-[19px]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMentionFilter("");
              setActivePopup((prev) => (prev === "mention" ? null : "mention"));
            }}
            aria-label="منشن کردن هم‌تیمی"
            title="منشن هم‌تیمی (@)"
            className={cn(
              "flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/14 hover:text-white",
              activePopup === "mention" && "bg-cyan-300/20 text-cyan-100"
            )}
          >
            <AtSign className="h-[19px] w-[19px]" />
          </button>

          <button
            type="button"
            onClick={() => {
              setTaskFilter("");
              setActivePopup((prev) => (prev === "task" ? null : "task"));
            }}
            aria-label="پیوست تسک"
            title="پیوست تسک (#)"
            className={cn(
              "flex h-10 cursor-pointer items-center justify-center gap-1 rounded-xl border border-transparent px-2.5 text-white/80 transition-all hover:border-cyan-200/35 hover:bg-cyan-300/14 hover:text-white",
              (activePopup === "task" || linkedTaskId) &&
                "border-cyan-200/50 bg-cyan-300/22 text-cyan-50"
            )}
          >
            <Hash className="h-4 w-4 text-cyan-200" />
            <span className="hidden text-[11px] font-bold sm:inline">
              پیوست تسک
            </span>
          </button>
        </div>

        {/* Auto-Expanding Textarea (16px on mobile prevents iOS Safari zoom) */}
        <textarea
          ref={textareaRef}
          rows={1}
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`پیام در ${channelName}...`}
          aria-label="متن پیام"
          className="no-scrollbar max-h-[120px] min-h-[40px] flex-1 resize-none bg-transparent px-1 py-2 text-base leading-relaxed text-white placeholder:text-white/45 focus:outline-none md:text-[13px]"
        />

        {/* Send Button */}
        <button
          type="submit"
          disabled={!canSend}
          aria-label="ارسال پیام"
          className={cn(
            "mb-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-all",
            canSend
              ? "cursor-pointer border-cyan-100/75 bg-gradient-to-br from-cyan-300 via-sky-300 to-purple-400 text-[#0f172a] shadow-[0_6px_18px_-4px_rgba(103,232,249,0.75)] hover:brightness-105 active:scale-90"
              : "cursor-not-allowed border-white/14 bg-white/8 text-white/35"
          )}
        >
          <Send className="h-4 w-4 -scale-x-100" />
        </button>
      </form>
    </div>
  );
}
