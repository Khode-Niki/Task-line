"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  Clock,
  Flag,
  MessageSquare,
  Pencil,
  Send,
  Sparkles,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import {
  GlassButton,
  GlassDatePickerModal,
  GlassPanel,
  GlassTimePickerModal,
  MemberAvatar,
  StatusBadge,
} from "@/components/ui";
import { PRIORITY_LABELS, STATUS_LABELS } from "@/data/seed";
import { cn } from "@/lib/cn";
import { toPersianDigits } from "@/lib/persian";
import {
  getTaskAssigneeIds,
  selectTaskComments,
  useCollaborationStore,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type { TaskStatus } from "@/types/schema";

const STATUS_OPTIONS: TaskStatus[] = ["todo", "in_progress", "review", "done"];

const QUICK_FOLLOWUPS = [
  "لطفاً بررسی شود",
  "در حال پیگیری هستم",
  "تکمیل و آماده تایید است ✅",
] as const;

export function TaskActivityDrawer() {
  const activeDrawerTaskId = useUIStore((s) => s.activeDrawerTaskId);
  const closeTaskDrawer = useUIStore((s) => s.closeTaskDrawer);
  const openEditTaskModal = useUIStore((s) => s.openEditTaskModal);

  const tasks = useTasksStore((s) => s.tasks);
  const setTaskStatus = useTasksStore((s) => s.setTaskStatus);
  const toggleTaskAssignee = useTasksStore((s) => s.toggleTaskAssignee);
  const deleteTask = useTasksStore((s) => s.deleteTask);
  const incrementCommentsCount = useTasksStore(
    (s) => s.incrementCommentsCount
  );

  const workspaces = useWorkspaceStore((s) => s.workspaces);
  const usersById = useWorkspaceStore((s) => s.usersById);
  const currentUserId = useWorkspaceStore((s) => s.currentUserId);

  const comments = useCollaborationStore((s) => s.comments);
  const addComment = useCollaborationStore((s) => s.addComment);
  const pushNotification = useCollaborationStore((s) => s.pushNotification);

  const [draft, setDraft] = useState("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);
  const threadEndRef = useRef<HTMLDivElement>(null);

  const updateTask = useTasksStore((s) => s.updateTask);
  const showToast = useUIStore((s) => s.showToast);

  const task = activeDrawerTaskId
    ? tasks.find((t) => t.id === activeDrawerTaskId) ?? null
    : null;

  const workspace = task
    ? workspaces.find((w) => w.id === task.workspaceId)
    : null;

  const taskComments = task ? selectTaskComments(comments, task.id) : [];

  useEffect(() => {
    if (!task) {
      setIsDatePickerOpen(false);
      setIsTimePickerOpen(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDatePickerOpen && !isTimePickerOpen) {
        closeTaskDrawer();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [task, isDatePickerOpen, isTimePickerOpen, closeTaskDrawer]);

  useEffect(() => {
    if (task && threadEndRef.current) {
      threadEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [task?.id, taskComments.length]);

  const submitCommentText = (text: string) => {
    if (!task || !text.trim()) return;
    addComment({
      taskId: task.id,
      workspaceId: task.workspaceId,
      authorId: currentUserId,
      body: text,
      kind: "comment",
    });
    incrementCommentsCount(task.id);

    if (workspace?.type === "team") {
      const actor = usersById[currentUserId];
      pushNotification({
        workspaceId: task.workspaceId,
        taskId: task.id,
        actorId: currentUserId,
        type: "commented",
        title: `پیگیری جدید در «${workspace.name}»`,
        message: `${actor?.name ?? "هم‌تیمی"} روی «${task.title}» پیام جدید ارسال کرد.`,
      });
    }

    setDraft("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    submitCommentText(draft);
  };

  const handleDelete = () => {
    if (!task) return;
    deleteTask(task.id);
    closeTaskDrawer();
  };

  return (
    <AnimatePresence>
      {task && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-labelledby="activity-drawer-title"
        >
          {/* Frosted Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeTaskDrawer}
            className="fixed inset-0 bg-[#070b1a]/55 backdrop-blur-sm"
          />

          {/* Left Slide-Over Glass Panel on Desktop / Keyboard-Safe Full Sheet on Mobile */}
          <motion.div
            initial={{ x: "-105%", opacity: 0.7 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-105%", opacity: 0.7 }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            className="relative z-10 flex h-[100dvh] w-full max-w-[460px] p-0 sm:p-4"
          >
            <GlassPanel
              variant="sidebar"
              glow="iridescent"
              brightRefraction
              className="flex h-full w-full flex-col rounded-none bg-[#161f3b]/92 pt-[env(safe-area-inset-top)] shadow-[0_32px_90px_-12px_rgba(5,9,24,0.85)] backdrop-blur-2xl sm:rounded-[24px] sm:pt-0"
            >
              {/* Top Action Header */}
              <div className="flex items-center justify-between gap-2 border-b border-white/14 px-5 py-4">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-white/90">
                    {task.category}
                  </span>
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                      task.priority === "high"
                        ? "border-rose-300/45 bg-rose-400/20 text-rose-200"
                        : "border-white/16 bg-white/8 text-white/75"
                    )}
                  >
                    <Flag className="h-3 w-3" />
                    <span>{PRIORITY_LABELS[task.priority]}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditTaskModal(task.id)}
                    title="ویرایش کار"
                    aria-label="ویرایش کار"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/80 transition-colors hover:bg-white/18 hover:text-white"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    title="حذف کار"
                    aria-label="حذف کار"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/80 transition-colors hover:border-rose-300/50 hover:bg-rose-500/25 hover:text-rose-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={closeTaskDrawer}
                    aria-label="بستن پنل پیگیری"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/80 transition-colors hover:bg-white/18 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Scrollable Details + Comments Thread */}
              <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4">
                {/* Title & Description */}
                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-cyan-200/85">
                      {workspace?.name ?? "فضای کاری"}
                    </span>
                    <StatusBadge status={task.status} />
                  </div>

                  <h2
                    id="activity-drawer-title"
                    className="text-lg leading-snug font-extrabold text-white"
                  >
                    {task.title}
                  </h2>

                  <p className="mt-2 text-xs leading-relaxed text-white/75">
                    {task.description ||
                      "توضیحات تکمیلی برای این وظیفه ثبت نشده است."}
                  </p>

                  {/* Interactive Date & Time Picker Metadata Triggers */}
                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-white/75">
                    <button
                      type="button"
                      onClick={() => setIsDatePickerOpen(true)}
                      title="تغییر تاریخ کار"
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/16 bg-white/8 px-2.5 py-1 transition-all hover:border-purple-300/60 hover:bg-white/16 hover:text-white active:scale-95"
                    >
                      <Calendar className="h-3.5 w-3.5 text-purple-200" />
                      <span className="font-semibold">
                        {toPersianDigits(task.dueDate)}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsTimePickerOpen(true)}
                      title="تغییر یا تنظیم ساعت"
                      className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/16 bg-white/8 px-2.5 py-1 transition-all hover:border-cyan-300/60 hover:bg-white/16 hover:text-white active:scale-95"
                    >
                      <Clock className="h-3.5 w-3.5 text-cyan-200" />
                      <span className="font-semibold">
                        {task.time
                          ? toPersianDigits(task.time)
                          : "تنظیم ساعت"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Live Status Switcher */}
                <div className="mb-4 rounded-2xl border border-white/14 bg-white/[0.05] p-3.5">
                  <span className="mb-2 block text-xs font-bold text-white/85">
                    وضعیت پیگیری
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {STATUS_OPTIONS.map((st) => {
                      const active = task.status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setTaskStatus(task.id, st)}
                          className={cn(
                            "h-9 cursor-pointer rounded-xl border px-2.5 text-xs font-bold transition-all",
                            active
                              ? "border-cyan-200/75 bg-gradient-to-l from-cyan-300/25 to-purple-300/25 text-white shadow-[0_0_14px_rgba(103,232,249,0.28)]"
                              : "border-white/14 bg-white/6 text-white/70 hover:bg-white/14 hover:text-white"
                          )}
                        >
                          {STATUS_LABELS[st]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Multi-Select Assignee Picker */}
                <div className="mb-5 rounded-2xl border border-white/14 bg-white/[0.05] p-3.5">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-white/85">
                      <UserIcon className="h-3.5 w-3.5 text-emerald-200" />
                      <span>مسئولین انجام</span>
                    </span>
                    <span className="text-[10.5px] font-medium text-cyan-200/80">
                      {getTaskAssigneeIds(task).length > 0
                        ? `${toPersianDigits(getTaskAssigneeIds(task).length)} نفر`
                        : "بدون مسئول"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(workspace?.members ?? []).map((member) => {
                      const isAssigned = getTaskAssigneeIds(task).includes(
                        member.id
                      );
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => toggleTaskAssignee(task.id, member.id)}
                          aria-pressed={isAssigned}
                          className={cn(
                            "flex cursor-pointer items-center gap-2 rounded-full border py-1 pr-1 pl-2.5 text-xs font-semibold transition-all active:scale-95",
                            isAssigned
                              ? "border-cyan-200/80 bg-cyan-300/24 text-white shadow-[0_0_12px_rgba(103,232,249,0.32)]"
                              : "border-white/14 bg-white/6 text-white/60 hover:bg-white/14 hover:text-white"
                          )}
                        >
                          <MemberAvatar
                            user={member}
                            size="sm"
                            showPresence
                          />
                          <span>{member.name}</span>
                          {isAssigned && (
                            <Check className="h-3 w-3 text-cyan-200 stroke-[2.8]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Comments & Follow-Up Log ("پیگیری و گفتگو") */}
                <div className="flex flex-1 flex-col">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="flex items-center gap-1.5 text-xs font-extrabold text-white">
                      <MessageSquare className="h-3.5 w-3.5 text-cyan-200" />
                      <span>پیگیری و گفتگو</span>
                    </h3>
                    <span className="rounded-full border border-white/14 bg-white/8 px-2 py-0.5 text-[10px] font-semibold text-white/70">
                      {toPersianDigits(taskComments.length)} رویداد
                    </span>
                  </div>

                  <div className="flex flex-col gap-2.5 pb-2">
                    {taskComments.length > 0 ? (
                      taskComments.map((item) => {
                        const author = usersById[item.authorId];
                        if (item.kind === "activity") {
                          return (
                            <div
                              key={item.id}
                              className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-[11px] text-white/65"
                            >
                              <div className="flex min-w-0 items-center gap-1.5">
                                <Sparkles className="h-3 w-3 shrink-0 text-purple-200" />
                                <span className="truncate">
                                  <strong className="font-semibold text-white/85">
                                    {author?.name ?? "عضو تیم"}
                                  </strong>{" "}
                                  {item.body}
                                </span>
                              </div>
                              <span className="shrink-0 text-[10px] text-white/45">
                                {toPersianDigits(item.timeLabel)}
                              </span>
                            </div>
                          );
                        }

                        const isMe = item.authorId === currentUserId;
                        return (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="flex items-start gap-2.5"
                          >
                            <MemberAvatar user={author} size="sm" />
                            <div
                              className={cn(
                                "min-w-0 flex-1 rounded-2xl border px-3.5 py-2.5",
                                isMe
                                  ? "border-cyan-200/30 bg-cyan-300/12"
                                  : "border-white/15 bg-white/10"
                              )}
                            >
                              <div className="mb-1 flex items-center justify-between gap-2">
                                <span className="text-[11px] font-bold text-white">
                                  {author?.name ?? "هم‌تیمی"}
                                </span>
                                <span className="text-[10px] text-white/50">
                                  {toPersianDigits(item.timeLabel)}
                                </span>
                              </div>
                              <p className="text-xs leading-relaxed text-white/90">
                                {item.body}
                              </p>
                            </div>
                          </motion.div>
                        );
                      })
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-6 text-center text-xs text-white/55">
                        هنوز پیامی برای این کار ثبت نشده است. اولین پیگیری را
                        ارسال کنید.
                      </div>
                    )}
                    <div ref={threadEndRef} />
                  </div>
                </div>
              </div>

              {/* Sticky Composer Footer (keyboard & safe-area friendly + 16px mobile input) */}
              <div className="border-t border-white/14 bg-white/[0.04] px-4 pt-3.5 pb-[max(0.9rem,env(safe-area-inset-bottom))]">
                {/* Quick Follow-Up Chips */}
                <div className="mb-2.5 flex flex-wrap gap-1.5">
                  {QUICK_FOLLOWUPS.map((quick) => (
                    <button
                      key={quick}
                      type="button"
                      onClick={() => submitCommentText(quick)}
                      className="cursor-pointer rounded-full border border-white/16 bg-white/8 px-2.5 py-1 text-[10.5px] font-medium text-white/80 transition-colors hover:border-cyan-200/45 hover:bg-cyan-300/16 hover:text-white"
                    >
                      {quick}
                    </button>
                  ))}
                </div>

                <form onSubmit={handleSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="نوشتن پیام یا پیگیری برای هم‌تیمی‌ها..."
                    className="h-11 min-w-0 flex-1 rounded-xl border border-white/20 bg-white/10 px-3.5 text-base text-white placeholder:text-white/45 focus:border-cyan-300/60 focus:bg-white/14 focus:outline-none md:h-10 md:text-xs"
                  />
                  <GlassButton
                    type="submit"
                    variant="glow"
                    size="sm"
                    disabled={!draft.trim()}
                    aria-label="ارسال پیام"
                    className="h-11 shrink-0 rounded-xl px-3.5 font-bold md:h-10"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>ارسال</span>
                  </GlassButton>
                </form>
              </div>
            </GlassPanel>
          </motion.div>

          <GlassDatePickerModal
            isOpen={isDatePickerOpen}
            value={task.dueDate}
            title="تغییر تاریخ کار"
            onChange={(nextKey) => {
              updateTask(task.id, { dueDate: nextKey });
              showToast(`تاریخ کار به ${nextKey} تغییر یافت`);
            }}
            onClose={() => setIsDatePickerOpen(false)}
          />

          <GlassTimePickerModal
            isOpen={isTimePickerOpen}
            value={task.time ?? ""}
            title="تنظیم ساعت کار"
            onChange={(nextTime) => {
              updateTask(task.id, { time: nextTime });
              showToast(
                nextTime ? `ساعت کار به ${nextTime} تنظیم شد` : "ساعت کار حذف شد",
                "info"
              );
            }}
            onClose={() => setIsTimePickerOpen(false)}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
