"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Flag,
  Plus,
  Save,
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
} from "@/components/ui";
import { PRIORITY_LABELS, STATUS_LABELS } from "@/data/seed";
import { useLiveTodayJalali } from "@/hooks/useLiveTodayJalali";
import { cn } from "@/lib/cn";
import {
  formatJalaliKey,
  formatJalaliShortDayMonth,
  getCurrentPersianWeekDays,
  getJalaliMonthLength,
  getPersianWeekdayIndex,
  JALALI_MONTH_NAMES,
  JALALI_WEEKDAY_NAMES,
  parseJalaliKey,
} from "@/lib/jalali";
import { toPersianDigits } from "@/lib/persian";
import {
  formatMonthDueDate,
  getTaskAssigneeIds,
  useTasksStore,
  useUIStore,
  useWorkspaceStore,
} from "@/store";
import type {
  CategoryColorToken,
  TaskCategory,
  TaskHorizon,
  TaskPriority,
  TaskStatus,
} from "@/types/schema";

const HORIZONS: { value: TaskHorizon; label: string }[] = [
  { value: "daily", label: "روزانه" },
  { value: "weekly", label: "هفتگی" },
  { value: "monthly", label: "ماهانه" },
];

const PRIORITIES: { value: TaskPriority; label: string; activeClass: string }[] = [
  {
    value: "low",
    label: "کم",
    activeClass:
      "border-emerald-200/60 bg-emerald-300/25 text-emerald-100 shadow-[0_0_16px_rgba(52,211,153,0.3)]",
  },
  {
    value: "medium",
    label: "متوسط",
    activeClass:
      "border-sky-200/65 bg-sky-300/25 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.35)]",
  },
  {
    value: "high",
    label: "بالا",
    activeClass:
      "border-rose-300/70 bg-rose-400/25 text-rose-100 shadow-[0_0_16px_rgba(251,113,133,0.4)]",
  },
];

const STATUSES: TaskStatus[] = ["todo", "in_progress", "review", "done"];

const CATEGORY_COLOR_ACTIVE_STYLES: Record<CategoryColorToken, string> = {
  sky: "border-sky-200/80 bg-sky-300/30 text-white shadow-[0_0_14px_rgba(56,189,248,0.35)]",
  violet:
    "border-purple-200/80 bg-purple-300/30 text-white shadow-[0_0_14px_rgba(192,132,252,0.35)]",
  amber:
    "border-amber-200/80 bg-amber-300/30 text-white shadow-[0_0_14px_rgba(251,191,36,0.3)]",
  emerald:
    "border-emerald-200/80 bg-emerald-300/30 text-white shadow-[0_0_14px_rgba(52,211,153,0.35)]",
  rose: "border-rose-200/80 bg-rose-300/30 text-white shadow-[0_0_14px_rgba(251,113,133,0.35)]",
  cyan: "border-cyan-200/80 bg-cyan-300/30 text-white shadow-[0_0_14px_rgba(103,232,249,0.35)]",
};

export function TaskModal() {
  const today = useLiveTodayJalali();
  const isOpen = useUIStore((s) => s.isTaskModalOpen);
  const editingTaskId = useUIStore((s) => s.editingTaskId);
  const modalDefaultHorizon = useUIStore((s) => s.modalDefaultHorizon);
  const modalDefaultDueDate = useUIStore((s) => s.modalDefaultDueDate);
  const modalDefaultTime = useUIStore((s) => s.modalDefaultTime);
  const modalDefaultTitle = useUIStore((s) => s.modalDefaultTitle);
  const modalDefaultAssigneeIds = useUIStore((s) => s.modalDefaultAssigneeIds);
  const viewedMonthYear = useUIStore((s) => s.viewedMonthYear);
  const viewedMonthNumber = useUIStore((s) => s.viewedMonthNumber);
  const closeTaskModal = useUIStore((s) => s.closeTaskModal);
  const setActiveTimeframe = useUIStore((s) => s.setActiveTimeframe);

  const todayKey = formatJalaliKey(today);
  const todayWeekdayIdx = getPersianWeekdayIndex(today);
  const currentWeekDays = getCurrentPersianWeekDays(today, today);
  const viewedMonthName = JALALI_MONTH_NAMES[viewedMonthNumber - 1] ?? "";

  const activeWorkspace = useWorkspaceStore((s) => s.getActiveWorkspace());
  const currentUserId = useWorkspaceStore((s) => s.currentUserId);

  const tasks = useTasksStore((s) => s.tasks);
  const categories = useTasksStore((s) => s.categories);
  const selectedCategory = useTasksStore((s) => s.selectedCategory);
  const createTask = useTasksStore((s) => s.createTask);
  const updateTask = useTasksStore((s) => s.updateTask);
  const deleteTask = useTasksStore((s) => s.deleteTask);

  const editingTask = editingTaskId
    ? tasks.find((t) => t.id === editingTaskId) ?? null
    : null;

  const isEditMode = Boolean(editingTask);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [horizon, setHorizon] = useState<TaskHorizon>("daily");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [category, setCategory] = useState<TaskCategory>("کاری");
  const [dueDate, setDueDate] = useState(() => formatJalaliKey(today));
  const [time, setTime] = useState("");
  const [weekDayIndex, setWeekDayIndex] = useState(todayWeekdayIdx);
  const [monthDay, setMonthDay] = useState(today.jd);
  const [assigneeIds, setAssigneeIds] = useState<string[]>([currentUserId]);
  const [titleError, setTitleError] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isTimePickerOpen, setIsTimePickerOpen] = useState(false);

  const parsedDueDate = parseJalaliKey(dueDate) ?? today;
  const activeDateMonthName =
    JALALI_MONTH_NAMES[parsedDueDate.jm - 1] ?? viewedMonthName;
  const activeDateMonthDaysCount = getJalaliMonthLength(
    parsedDueDate.jy,
    parsedDueDate.jm
  );
  const activeDateHint = `${JALALI_WEEKDAY_NAMES[getPersianWeekdayIndex(parsedDueDate)] ?? ""}، ${formatJalaliShortDayMonth(parsedDueDate)}`;

  const toggleAssignee = (memberId: string) => {
    setAssigneeIds((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId]
    );
  };

  // Sync form fields whenever modal opens or target task changes
  useEffect(() => {
    if (!isOpen) {
      setIsDatePickerOpen(false);
      setIsTimePickerOpen(false);
      return;
    }

    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description);
      setHorizon(editingTask.horizon);
      setStatus(editingTask.status);
      setPriority(editingTask.priority);
      setCategory(editingTask.category);
      setDueDate(editingTask.dueDate);
      setTime(editingTask.time ?? "");
      setWeekDayIndex(editingTask.weekDayIndex ?? 0);
      setMonthDay(editingTask.monthDay ?? 11);
      setAssigneeIds(getTaskAssigneeIds(editingTask));
      setTitleError(false);
    } else {
      const nextHorizon = modalDefaultHorizon ?? "daily";
      const parsedDefaultDate = parseJalaliKey(modalDefaultDueDate ?? undefined);
      setTitle(modalDefaultTitle ?? "");
      setDescription("");
      setHorizon(nextHorizon);
      setStatus("todo");
      setPriority("medium");
      setCategory(selectedCategory ?? "کاری");
      setDueDate(
        modalDefaultDueDate ??
          (nextHorizon === "monthly"
            ? formatMonthDueDate(viewedMonthYear, viewedMonthNumber, today.jd)
            : todayKey)
      );
      setTime(modalDefaultTime ?? "");
      setWeekDayIndex(
        parsedDefaultDate
          ? getPersianWeekdayIndex(parsedDefaultDate)
          : todayWeekdayIdx
      );
      setMonthDay(parsedDefaultDate ? parsedDefaultDate.jd : today.jd);
      setAssigneeIds(
        modalDefaultAssigneeIds && modalDefaultAssigneeIds.length > 0
          ? modalDefaultAssigneeIds
          : [currentUserId]
      );
      setTitleError(false);
    }
  }, [
    isOpen,
    editingTask,
    modalDefaultHorizon,
    modalDefaultDueDate,
    modalDefaultTime,
    modalDefaultTitle,
    modalDefaultAssigneeIds,
    selectedCategory,
    viewedMonthYear,
    viewedMonthNumber,
    today.jd,
    todayKey,
    todayWeekdayIdx,
    currentUserId,
  ]);

  // Close on Escape (ONLY when nested date/time picker modals are closed)
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isDatePickerOpen && !isTimePickerOpen) {
        closeTaskModal();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, isDatePickerOpen, isTimePickerOpen, closeTaskModal]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setTitleError(true);
      return;
    }

    const rawDue = dueDate.trim();
    const formattedDueDate = rawDue
      ? toPersianDigits(rawDue)
      : horizon === "monthly"
        ? formatMonthDueDate(viewedMonthYear, viewedMonthNumber, monthDay)
        : todayKey;
    const parsedSubmitted = parseJalaliKey(formattedDueDate);
    const resolvedMonthDay = parsedSubmitted ? parsedSubmitted.jd : monthDay;
    const resolvedWeekDayIndex = parsedSubmitted
      ? getPersianWeekdayIndex(parsedSubmitted)
      : weekDayIndex;

    const formattedTime = time.trim() ? toPersianDigits(time.trim()) : undefined;

    if (editingTask) {
      updateTask(editingTask.id, {
        title,
        description,
        horizon,
        status,
        priority,
        category,
        dueDate: formattedDueDate,
        time: formattedTime,
        assigneeIds,
        assigneeId: assigneeIds[0],
        weekDayIndex: resolvedWeekDayIndex,
        monthDay: resolvedMonthDay,
      });
    } else {
      createTask(
        {
          title,
          description,
          horizon,
          status,
          priority,
          category,
          dueDate: formattedDueDate,
          time: formattedTime,
          assigneeIds,
          assigneeId: assigneeIds[0],
          weekDayIndex: resolvedWeekDayIndex,
          monthDay: resolvedMonthDay,
        },
        activeWorkspace.id,
        currentUserId
      );
      setActiveTimeframe(horizon);
    }

    closeTaskModal();
  };

  const handleDelete = () => {
    if (!editingTask) return;
    deleteTask(editingTask.id);
    closeTaskModal();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center p-0 md:items-center md:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="task-modal-title"
        >
          {/* Frosted Aurora Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeTaskModal}
            className="fixed inset-0 bg-[#080d1e]/60 backdrop-blur-md"
          />

          {/* Slide-Up Glass Bottom Sheet (mobile) / Centered Glass Modal (desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 36, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 360, damping: 30 }}
            className="relative z-10 w-full md:max-w-[540px]"
          >
            <GlassPanel
              variant="sidebar"
              glow="iridescent"
              className="max-h-[92dvh] overflow-y-auto rounded-t-[28px] rounded-b-none border-white/30 bg-[#18213c]/88 px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-[0_32px_90px_-12px_rgba(6,10,24,0.8)] backdrop-blur-2xl md:max-h-[90vh] md:rounded-[24px] md:p-6"
            >
              {/* Mobile iOS Drag Handle Indicator */}
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1.5 w-11 rounded-full bg-white/30 md:hidden"
              />
              {/* Modal Header */}
              <div className="mb-5 flex items-center justify-between border-b border-white/15 pb-4">
                <div>
                  <h2
                    id="task-modal-title"
                    className="text-lg font-extrabold text-white"
                  >
                    {isEditMode ? "ویرایش کار" : "افزودن کار جدید"}
                  </h2>
                  <p className="mt-0.5 text-xs text-white/60">
                    {activeWorkspace.name} •{" "}
                    {isEditMode
                      ? "تغییرات بلافاصله ذخیره می‌شوند"
                      : "جزئیات وظیفه جدید خود را مشخص کنید"}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeTaskModal}
                  aria-label="بستن پنجره"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/8 text-white/75 transition-colors hover:bg-white/18 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="task-title-input"
                    className="text-xs font-semibold text-white/85"
                  >
                    عنوان کار <span className="text-rose-300">*</span>
                  </label>
                  <input
                    id="task-title-input"
                    type="text"
                    autoFocus
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      if (titleError) setTitleError(false);
                    }}
                    placeholder="مثلاً: تکمیل طراحی صفحه تنظیمات..."
                    className={cn(
                      "h-11 w-full rounded-xl border bg-white/10 px-3.5 text-base text-white placeholder:text-white/45 backdrop-blur-md transition-all focus:bg-white/14 focus:outline-none focus:ring-2 md:text-sm",
                      titleError
                        ? "border-rose-400/80 focus:border-rose-300 focus:ring-rose-400/30"
                        : "border-white/20 focus:border-cyan-300/60 focus:ring-cyan-300/25"
                    )}
                  />
                  {titleError && (
                    <span className="text-[11px] font-medium text-rose-300">
                      لطفاً عنوان کار را وارد کنید.
                    </span>
                  )}
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="task-desc-input"
                    className="text-xs font-semibold text-white/85"
                  >
                    توضیحات
                  </label>
                  <textarea
                    id="task-desc-input"
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="یادداشت‌ها یا جزئیات تکمیلی..."
                    className="w-full resize-none rounded-xl border border-white/18 bg-white/8 px-3.5 py-2.5 text-base leading-relaxed text-white placeholder:text-white/45 backdrop-blur-md transition-all focus:border-cyan-300/55 focus:bg-white/12 focus:outline-none focus:ring-2 focus:ring-cyan-300/20 md:text-xs"
                  />
                </div>

                {/* Horizon Selector (Daily / Weekly / Monthly) */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-white/85">
                    بازه زمانی
                  </span>
                  <div className="grid grid-cols-3 gap-2 rounded-2xl border border-white/18 bg-white/8 p-1">
                    {HORIZONS.map((item) => {
                      const active = horizon === item.value;
                      return (
                        <button
                          key={item.value}
                          type="button"
                          onClick={() => setHorizon(item.value)}
                          className={cn(
                            "h-9 cursor-pointer rounded-xl text-xs font-bold transition-all",
                            active
                              ? "glass-segmented-active border border-white/75 text-[#141d38]"
                              : "text-white/75 hover:bg-white/10 hover:text-white"
                          )}
                        >
                          {item.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Priority & Category Row */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Priority */}
                  <div className="flex flex-col gap-1.5">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-white/85">
                      <Flag className="h-3.5 w-3.5 text-rose-300" />
                      <span>اولویت ({PRIORITY_LABELS[priority]})</span>
                    </span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {PRIORITIES.map((p) => {
                        const active = priority === p.value;
                        return (
                          <button
                            key={p.value}
                            type="button"
                            onClick={() => setPriority(p.value)}
                            className={cn(
                              "h-9 cursor-pointer rounded-xl border text-xs font-bold transition-all",
                              active
                                ? p.activeClass
                                : "border-white/15 bg-white/8 text-white/70 hover:bg-white/14 hover:text-white"
                            )}
                          >
                            {p.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Category */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-white/85">
                      دسته‌بندی
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {categories.map((cat) => {
                        const active = category === cat.name;
                        return (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setCategory(cat.name)}
                            className={cn(
                              "h-9 cursor-pointer truncate rounded-xl border px-2 text-xs font-bold transition-all",
                              active
                                ? CATEGORY_COLOR_ACTIVE_STYLES[cat.colorToken]
                                : "border-white/15 bg-white/8 text-white/70 hover:bg-white/14 hover:text-white"
                            )}
                          >
                            {cat.name}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Status Selector (Prepared for Status Tracking) */}
                <div className="flex flex-col gap-1.5">
                  <span className="text-xs font-semibold text-white/85">
                    وضعیت پیشرفت
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
                    {STATUSES.map((st) => {
                      const active = status === st;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setStatus(st)}
                          className={cn(
                            "h-8.5 cursor-pointer rounded-xl border px-2 text-[11px] font-semibold transition-all",
                            active
                              ? "border-cyan-200/70 bg-cyan-300/22 text-white shadow-[0_0_12px_rgba(103,232,249,0.28)]"
                              : "border-white/14 bg-white/6 text-white/70 hover:bg-white/12 hover:text-white"
                          )}
                        >
                          {STATUS_LABELS[st]}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Contextual Schedule: Weekday (Weekly) / Day of Month (Monthly) */}
                {horizon === "weekly" && (
                  <div className="flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-white/85">
                      روز هفته
                    </span>
                    <div className="grid grid-cols-7 gap-1">
                      {currentWeekDays.map((wd) => {
                        const active = weekDayIndex === wd.index;
                        return (
                          <button
                            key={wd.id}
                            type="button"
                            onClick={() => {
                              setWeekDayIndex(wd.index);
                              setDueDate(wd.key);
                              setMonthDay(wd.date.jd);
                            }}
                            className={cn(
                              "h-8 cursor-pointer rounded-lg border text-[10px] font-bold transition-all",
                              active
                                ? "border-cyan-200/75 bg-cyan-300/25 text-white"
                                : "border-white/14 bg-white/6 text-white/70 hover:bg-white/14"
                            )}
                          >
                            {wd.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {horizon === "monthly" && (
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs font-semibold text-white/85">
                      <span>روز {activeDateMonthName} ماه</span>
                      <span className="text-cyan-200">
                        روز {toPersianDigits(monthDay)} {activeDateMonthName}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={activeDateMonthDaysCount}
                      value={Math.min(monthDay, activeDateMonthDaysCount)}
                      onChange={(e) => {
                        const nextDay = Number(e.target.value);
                        setMonthDay(nextDay);
                        setDueDate(
                          formatMonthDueDate(
                            parsedDueDate.jy,
                            parsedDueDate.jm,
                            nextDay
                          )
                        );
                        setWeekDayIndex(
                          getPersianWeekdayIndex({
                            jy: parsedDueDate.jy,
                            jm: parsedDueDate.jm,
                            jd: nextDay,
                          })
                        );
                      }}
                      className="h-2 w-full cursor-pointer accent-cyan-300"
                    />
                  </div>
                )}

                {/* Interactive Glass Date & Time Picker Trigger Row */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Time Trigger Button */}
                  <div className="flex flex-col gap-1.5">
                    <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
                      <Clock className="h-3.5 w-3.5 text-cyan-200" />
                      <span>ساعت</span>
                    </span>
                    <div className="relative flex items-center">
                      <button
                        id="task-time-trigger"
                        type="button"
                        onClick={() => setIsTimePickerOpen(true)}
                        aria-haspopup="dialog"
                        aria-expanded={isTimePickerOpen}
                        className={cn(
                          "group flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-right backdrop-blur-md transition-all hover:border-cyan-300/60 hover:bg-white/16 hover:shadow-[0_0_16px_-4px_rgba(103,232,249,0.4)] active:scale-[0.99] md:min-h-[40px]",
                          time && "pl-9"
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <Clock className="h-4 w-4 shrink-0 text-cyan-200/85" />
                          <span
                            className={cn(
                              "truncate text-xs font-bold",
                              time ? "text-white" : "font-medium text-white/45"
                            )}
                          >
                            {time ? toPersianDigits(time) : "انتخاب ساعت..."}
                          </span>
                        </span>
                        {!time && (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-white/50 transition-colors group-hover:text-cyan-200" />
                        )}
                      </button>

                      {time && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setTime("");
                          }}
                          title="حذف ساعت"
                          aria-label="حذف ساعت"
                          className="absolute left-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-white/16 bg-white/12 text-white/75 transition-colors hover:border-rose-300/50 hover:bg-rose-500/25 hover:text-white"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Date Trigger Button */}
                  <div className="flex flex-col gap-1.5">
                    <span className="flex items-center gap-1 text-xs font-semibold text-white/80">
                      <Calendar className="h-3.5 w-3.5 text-purple-200" />
                      <span>تاریخ</span>
                    </span>
                    <button
                      id="task-date-trigger"
                      type="button"
                      onClick={() => setIsDatePickerOpen(true)}
                      aria-haspopup="dialog"
                      aria-expanded={isDatePickerOpen}
                      className="group flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-2 rounded-xl border border-white/20 bg-white/10 px-3 text-right backdrop-blur-md transition-all hover:border-purple-300/65 hover:bg-white/16 hover:shadow-[0_0_16px_-4px_rgba(192,132,252,0.45)] active:scale-[0.99] md:min-h-[40px]"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <Calendar className="h-4 w-4 shrink-0 text-purple-200/90" />
                        <span className="truncate text-xs font-bold text-white">
                          {toPersianDigits(dueDate)}
                        </span>
                      </span>
                      <span className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-cyan-200/85">
                        <span className="hidden sm:inline">{activeDateHint}</span>
                        <ChevronDown className="h-3.5 w-3.5 text-white/55 transition-colors group-hover:text-cyan-200" />
                      </span>
                    </button>
                  </div>
                </div>

                {/* Visual Multi-Select Assignee Picker with Team Member Avatars ("مسئول انجام") */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-white/85">
                      <UserIcon className="h-3.5 w-3.5 text-emerald-200" />
                      <span>مسئول انجام (انتخاب چندتایی)</span>
                    </span>
                    <span className="text-[11px] font-medium text-cyan-200/85">
                      {assigneeIds.length > 0
                        ? `${toPersianDigits(assigneeIds.length)} نفر انتخاب‌شده`
                        : "بدون مسئول"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {activeWorkspace.members.map((member) => {
                      const isSelected = assigneeIds.includes(member.id);
                      return (
                        <button
                          key={member.id}
                          type="button"
                          onClick={() => toggleAssignee(member.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            "flex cursor-pointer items-center gap-2 rounded-full border py-1 pr-1.5 pl-3 text-xs font-semibold transition-all active:scale-95",
                            isSelected
                              ? "border-cyan-200/80 bg-cyan-300/24 text-white shadow-[0_0_14px_rgba(103,232,249,0.35)]"
                              : "border-white/15 bg-white/[0.06] text-white/60 hover:border-white/30 hover:bg-white/14 hover:text-white"
                          )}
                        >
                          <MemberAvatar
                            user={member}
                            size="sm"
                            showPresence
                          />
                          <span>{member.name}</span>
                          {isSelected && (
                            <Check className="h-3 w-3 text-cyan-200 stroke-[2.8]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2.5 border-t border-white/15 pt-4">
                  <div className="flex items-center gap-2">
                    <GlassButton
                      type="submit"
                      variant="primary"
                      size="md"
                      className="h-10 rounded-xl px-5 font-extrabold"
                    >
                      {isEditMode ? (
                        <>
                          <Save className="h-4 w-4" />
                          <span>ذخیره تغییرات</span>
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4 stroke-[2.4]" />
                          <span>ایجاد کار</span>
                        </>
                      )}
                    </GlassButton>

                    <GlassButton
                      type="button"
                      variant="glass"
                      size="md"
                      onClick={closeTaskModal}
                      className="h-10 rounded-xl px-4 text-white/85"
                    >
                      انصراف
                    </GlassButton>
                  </div>

                  {isEditMode && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-rose-300/35 bg-rose-500/18 px-3.5 text-xs font-bold text-rose-200 transition-colors hover:bg-rose-500/30 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>حذف کار</span>
                    </button>
                  )}
                </div>
              </form>
            </GlassPanel>
          </motion.div>

          {/* Nested Portal Glass Date & Time Picker Modals (z-[80], isolated Escape/Backdrop) */}
          <GlassDatePickerModal
            isOpen={isDatePickerOpen}
            value={dueDate}
            onChange={(nextKey, nextDate) => {
              setDueDate(nextKey);
              setMonthDay(nextDate.jd);
              setWeekDayIndex(getPersianWeekdayIndex(nextDate));
            }}
            onClose={() => setIsDatePickerOpen(false)}
          />

          <GlassTimePickerModal
            isOpen={isTimePickerOpen}
            value={time}
            onChange={(nextTime) => setTime(nextTime)}
            onClose={() => setIsTimePickerOpen(false)}
          />
        </div>
      )}
    </AnimatePresence>
  );
}
