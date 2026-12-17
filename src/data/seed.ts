import {
  addJalaliDays,
  formatJalaliKey,
  getClampedDateInShiftedMonth,
  getCurrentPersianWeekDays,
  getPersianWeekdayIndex,
  getTodayJalali,
  JALALI_MONTH_NAMES,
  type JalaliDate,
} from "@/lib/jalali";
import type {
  AppNotification,
  CategoryMeta,
  Task,
  TaskCategory,
  TaskComment,
  TaskPriority,
  TaskStatus,
  User,
  UserRole,
  Workspace,
} from "@/types/schema";

export const CATEGORY_CATALOG: readonly CategoryMeta[] = [
  { id: "cat_work", name: "کاری", colorToken: "sky" },
  { id: "cat_personal", name: "شخصی", colorToken: "violet" },
  { id: "cat_learning", name: "آموزش", colorToken: "amber" },
  { id: "cat_health", name: "سلامتی", colorToken: "emerald" },
] as const;

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: "اولویت کم",
  medium: "اولویت متوسط",
  high: "اولویت بالا",
};

/** Exact collaborative team tracking statuses */
export const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "برای انجام",
  in_progress: "در حال انجام",
  review: "نیاز به بررسی",
  done: "تکمیل شده",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  owner: "مدیر کل",
  admin: "مدیر",
  member: "عضو تیم",
  viewer: "مشاهده‌گر",
};

/* -------------------------------------------------------------------------- */
/* Seed Users (Personal + Collaborative Teammates)                            */
/* -------------------------------------------------------------------------- */

export const SEED_USERS: Record<string, User> = {
  usr_arash: {
    id: "usr_arash",
    name: "آرش راد",
    email: "arash.rad@taskline.app",
    role: "owner",
    roleTitle: "طراح و مدیر محصول",
    planLabel: "کاربر ویژه",
    avatarPreset: "arash",
    avatarColor: "indigo",
    initials: "آر",
    presence: "online",
  },
  usr_sara: {
    id: "usr_sara",
    name: "سارا کریمی",
    email: "sara.karimi@taskline.app",
    role: "admin",
    roleTitle: "طراح ارشد رابط کاربری",
    avatarPreset: "sara",
    avatarColor: "rose",
    initials: "سک",
    presence: "online",
  },
  usr_nima: {
    id: "usr_nima",
    name: "نیما تهرانی",
    email: "nima.tehrani@taskline.app",
    role: "member",
    roleTitle: "مهندس بک‌اند و Supabase",
    avatarPreset: "farhad",
    avatarColor: "emerald",
    initials: "نت",
    presence: "online",
  },
  usr_amir: {
    id: "usr_amir",
    name: "امیر حسینی",
    email: "amir.hosseini@taskline.app",
    role: "member",
    roleTitle: "توسعه‌دهنده فرانت‌اند",
    avatarPreset: "amir",
    avatarColor: "sky",
    initials: "اح",
    presence: "away",
  },
  usr_mahsa: {
    id: "usr_mahsa",
    name: "مهسا رضایی",
    email: "mahsa.rezaei@taskline.app",
    role: "admin",
    roleTitle: "مدیر رشد و مارکتینگ",
    avatarPreset: "maryam",
    avatarColor: "amber",
    initials: "مر",
    presence: "online",
  },
};

export const SEED_CURRENT_USER: User = SEED_USERS.usr_arash;

/* -------------------------------------------------------------------------- */
/* Seed Workspaces (Personal + Team Workspaces)                               */
/* -------------------------------------------------------------------------- */

export const SEED_WORKSPACES: Workspace[] = [
  {
    id: "ws_personal_arash",
    name: "فضای شخصی",
    type: "personal",
    members: [SEED_USERS.usr_arash],
    inviteCode: "personal-arash",
    accentColor: "cyan",
    createdAt: "2026-12-01T08:00:00Z",
  },
  {
    id: "ws_team_tech",
    name: "تیم فنی",
    type: "team",
    members: [
      SEED_USERS.usr_arash,
      SEED_USERS.usr_sara,
      SEED_USERS.usr_nima,
      SEED_USERS.usr_amir,
    ],
    inviteCode: "tech-core-92x",
    accentColor: "purple",
    createdAt: "2026-12-03T09:00:00Z",
  },
  {
    id: "ws_team_marketing",
    name: "پروژه مارکتینگ",
    type: "team",
    members: [SEED_USERS.usr_arash, SEED_USERS.usr_mahsa, SEED_USERS.usr_sara],
    inviteCode: "mkt-launch-48k",
    accentColor: "pink",
    createdAt: "2026-12-05T10:30:00Z",
  },
];

function dateFields(date: JalaliDate) {
  return {
    dueDate: formatJalaliKey(date),
    weekDayIndex: getPersianWeekdayIndex(date),
    monthDay: date.jd,
  };
}

function makeTask(
  partial: Omit<
    Task,
    "createdAt" | "updatedAt" | "commentsCount" | "assigneeIds"
  > & {
    commentsCount?: number;
    assigneeIds?: string[];
  },
  isoNow: string
): Task {
  const resolvedAssignees =
    partial.assigneeIds ?? (partial.assigneeId ? [partial.assigneeId] : []);
  return {
    commentsCount: partial.commentsCount ?? 0,
    assigneeIds: resolvedAssignees,
    assigneeId: resolvedAssignees[0],
    createdAt: isoNow,
    updatedAt: isoNow,
    ...partial,
  };
}

/* -------------------------------------------------------------------------- */
/* Dynamic Relative Seed Tasks Generator (Always Synced to Live Real Today)   */
/* -------------------------------------------------------------------------- */

export function buildSeedTasks(today: JalaliDate = getTodayJalali()): Task[] {
  const isoNow = new Date().toISOString();
  const weekDays = getCurrentPersianWeekDays(today, today);
  const currentMonthName = JALALI_MONTH_NAMES[today.jm - 1] ?? "جاری";
  const prevMonthDate = getClampedDateInShiftedMonth(today, -1, 15);
  const prevMonthName = JALALI_MONTH_NAMES[prevMonthDate.jm - 1] ?? "گذشته";
  const nextMonthDate = getClampedDateInShiftedMonth(today, 1, 10);
  const nextMonthName = JALALI_MONTH_NAMES[nextMonthDate.jm - 1] ?? "آینده";

  const onRelativeDay = (offsetDays: number) =>
    dateFields(addJalaliDays(today, offsetDays));
  const onThisWeekDay = (weekdayIdx: number) =>
    dateFields(weekDays[weekdayIdx]?.date ?? today);
  const onMonthDay = (monthOffset: number, preferredDay: number) =>
    dateFields(getClampedDateInShiftedMonth(today, monthOffset, preferredDay));

  const todayWeekdayIdx = getPersianWeekdayIndex(today);
  const offsetWeekDay = (deltaFromToday: number) =>
    (todayWeekdayIdx + deltaFromToday + 7) % 7;

  return [
    /* ===================== Workspace 1: فضای شخصی ===================== */
    // Daily tasks — anchored to exact live TODAY
    makeTask(
      {
        id: "tsk_d1",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "طراحی نهایی رابط کاربری وب‌اپ",
        description:
          "نهایی‌سازی جزئیات گلس‌مورفیسم و انیمیشن‌های بنتو گرید تسک‌لاین.",
        horizon: "daily",
        status: "in_progress",
        priority: "high",
        category: "کاری",
        ...onRelativeDay(0),
        commentsCount: 2,
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_d2",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "جلسه هماهنگی هفتگی با تیم فنی",
        description: "مرور معماری پایگاه داده و زمان‌بندی فاز چندکاربره.",
        horizon: "daily",
        status: "todo",
        priority: "medium",
        category: "کاری",
        ...onRelativeDay(0),
        time: "۱۰:۳۰ صبح",
        commentsCount: 1,
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_d3",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "بررسی و پاسخ به ایمیل‌ها",
        description: "پاسخ به بازخوردهای طراحی و هماهنگی جلسات هفته.",
        horizon: "daily",
        status: "done",
        priority: "low",
        category: "شخصی",
        ...onRelativeDay(0),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_d4",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "ورزش و پیاده‌روی عصر",
        description: "۴۵ دقیقه پیاده‌روی تند و حرکات کششی برای حفظ تمرکز.",
        horizon: "daily",
        status: "done",
        priority: "medium",
        category: "سلامتی",
        ...onRelativeDay(0),
        time: "۱۸:۰۰ عصر",
      },
      isoNow
    ),

    // Weekly tasks — distributed across all 7 days of the live Persian week (شنبه تا جمعه)
    makeTask(
      {
        id: "tsk_w1",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "تحویل نسخه اولیه سیستم طراحی",
        description: "آماده‌سازی کامپوننت‌های پایه شیشه‌ای و توکن‌های رنگی.",
        horizon: "weekly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onThisWeekDay(0),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_w2",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "مطالعه معماری Supabase و RLS",
        description: "بررسی سیاست‌های دسترسی چندکاربره برای فضای کاری تیمی.",
        horizon: "weekly",
        status: "done",
        priority: "medium",
        category: "آموزش",
        ...onThisWeekDay(1),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_w3",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "نقطه عطف طراحی سیستم گلس",
        description: "هماهنگ‌سازی تمام کارت‌های داشبورد با نورپردازی پس‌زمینه.",
        horizon: "weekly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onThisWeekDay(2),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_w4",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "جلسه همگام‌سازی محصول",
        description: "بازبینی تجربه کاربری RTL و انیمیشن‌های جابه‌جایی بازه‌ها.",
        horizon: "weekly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onThisWeekDay(3),
        time: "۱۴:۰۰",
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_w5",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "دموی داخلی با تیم فنی",
        description: "نمایش نسخه تعاملی و دریافت بازخورد عملکردی.",
        horizon: "weekly",
        status: "in_progress",
        priority: "high",
        category: "کاری",
        ...onThisWeekDay(4),
        time: "۱۶:۳۰",
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_w6",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "کارگاه تایپ‌اسکریپت پیشرفته",
        description: "تمرین الگوهای تایپ امن برای فروشگاه وضعیت Zustand.",
        horizon: "weekly",
        status: "todo",
        priority: "low",
        category: "آموزش",
        ...onThisWeekDay(5),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_w7",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "مرور شخصی و ریکاوری پایان هفته",
        description: "ارزیابی دستاوردهای هفته و برنامه‌ریزی آرام هفته جدید.",
        horizon: "weekly",
        status: "done",
        priority: "low",
        category: "سلامتی",
        ...onThisWeekDay(6),
      },
      isoNow
    ),

    // Previous month historical tasks
    makeTask(
      {
        id: "tsk_ab1",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "تحقیق کاربری و وایرفریم اولیه تسک‌لاین",
        description:
          "بررسی نیازهای کاربران فارسی‌زبان برای مدیریت کارهای روزانه.",
        horizon: "monthly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onMonthDay(-1, 5),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_ab2",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "انتخاب پالت رنگ و فونت فارسی دانا",
        description: "آزمون خوانایی اعداد فارسی روی سطوح شیشه‌ای مات.",
        horizon: "monthly",
        status: "done",
        priority: "medium",
        category: "کاری",
        ...onMonthDay(-1, 12),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_ab3",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: `تدوین برنامه مطالعه ماه ${prevMonthName}`,
        description: "مرور الگوهای طراحی مدرن وب و React 19.",
        horizon: "monthly",
        status: "done",
        priority: "low",
        category: "آموزش",
        ...onMonthDay(-1, 19),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_ab4",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: `جمع‌بندی و مرور دستاوردهای ${prevMonthName} ماه`,
        description: "بستن اسپرینت طراحی اولیه و آماده شدن برای ماه جاری.",
        horizon: "monthly",
        status: "done",
        priority: "medium",
        category: "شخصی",
        ...onMonthDay(-1, 27),
      },
      isoNow
    ),

    // Upcoming next-month task
    makeTask(
      {
        id: "tsk_dy1",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: `برنامه‌ریزی انتشار نسخه ۱.۰ در ${nextMonthName} ماه`,
        description: "آماده‌سازی چک‌لیست نهایی انتشار عمومی در ماه آینده.",
        horizon: "monthly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onMonthDay(1, 10),
      },
      isoNow
    ),

    // Current live month tasks spread cleanly across the month
    makeTask(
      {
        id: "tsk_m1",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "راه‌اندازی زیرساخت Next.js و فونت فارسی",
        description: "پیکربندی کامل RTL، Tailwind و فونت دانا و وزیرمتن.",
        horizon: "monthly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onMonthDay(0, 3),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_m2",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "طراحی پوسته دسکتاپ بدون حاشیه",
        description: "ساخت شل دسکتاپ به سبک ویندوز و نوار عنوان شیشه‌ای.",
        horizon: "monthly",
        status: "done",
        priority: "medium",
        category: "کاری",
        ...onMonthDay(0, 6),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_m3",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: `تکمیل برنامه ورزشی ماه ${currentMonthName}`,
        description: "حفظ نظم ۱۲ جلسه تمرین هوازی و پیاده‌روی در طول ماه.",
        horizon: "monthly",
        status: "done",
        priority: "medium",
        category: "سلامتی",
        ...onMonthDay(0, 9),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_m4",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "نقطه عطف انتشار نسخه بتا",
        description: "تکمیل تمام ویجت‌های داشبورد و CRUD محلی با ذخیره‌سازی پایدار.",
        horizon: "monthly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onMonthDay(0, 11),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_m5",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "مطالعه کتاب طراحی سیستم‌های مقیاس‌پذیر",
        description: "خلاصه‌برداری از فصل‌های کلیدی معماری رابط کاربری.",
        horizon: "monthly",
        status: "done",
        priority: "low",
        category: "آموزش",
        ...onMonthDay(0, 14),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_m6",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "ساماندهی بودجه و اهداف شخصی ماه",
        description: `مرور هزینه‌ها و اهداف شخصی ماه ${currentMonthName}.`,
        horizon: "monthly",
        status: "done",
        priority: "medium",
        category: "شخصی",
        ...onMonthDay(0, 16),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_m7",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: `برنامه‌ریزی اهداف ماه ${currentMonthName} و بازبینی نهایی`,
        description: "ارزیابی شاخص‌های بهره‌وری و تعیین اولویت‌های ماه آینده.",
        horizon: "monthly",
        status: "review",
        priority: "medium",
        category: "شخصی",
        ...onMonthDay(0, 18),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_m8",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "تدوین نقشه راه تیمی فاز دوم",
        description: "تعریف ساختار تیم‌ها، دعوت اعضا و انتساب وظایف در Supabase.",
        horizon: "monthly",
        status: "todo",
        priority: "high",
        category: "کاری",
        ...onMonthDay(0, 21),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_m9",
        workspaceId: "ws_personal_arash",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "آزمون کارایی و دسترس‌پذیری رابط کاربری",
        description: "بررسی کنتراست رنگ‌ها، ناوبری صفحه‌کلید و سرعت رندر.",
        horizon: "monthly",
        status: "todo",
        priority: "medium",
        category: "آموزش",
        ...onRelativeDay(-1),
      },
      isoNow
    ),

    /* ===================== Workspace 2: تیم فنی ===================== */
    makeTask(
      {
        id: "tsk_t1",
        workspaceId: "ws_team_tech",
        creatorId: "usr_arash",
        assigneeId: "usr_nima",
        assigneeIds: ["usr_nima", "usr_arash"],
        title: "پیاده‌سازی سیاست‌های RLS در Supabase",
        description:
          "تنظیم دسترسی‌های خواندن و نوشتن برای اعضای هر فضای کاری و تست جداسازی داده‌ها.",
        horizon: "daily",
        status: "review",
        priority: "high",
        category: "کاری",
        ...onRelativeDay(0),
        time: "۱۱:۰۰ صبح",
        commentsCount: 2,
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_t2",
        workspaceId: "ws_team_tech",
        creatorId: "usr_sara",
        assigneeId: "usr_arash",
        assigneeIds: ["usr_arash", "usr_sara"],
        title: "بازبینی طراحی پنل پیگیری و گفتگو",
        description:
          "بررسی انیمیشن اسلاید از چپ، کنتراست پیام‌ها و نمایش آواتارهای هم‌تیمی‌ها.",
        horizon: "daily",
        status: "in_progress",
        priority: "high",
        category: "کاری",
        ...onRelativeDay(0),
        time: "۱۴:۳۰",
        commentsCount: 2,
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_t3",
        workspaceId: "ws_team_tech",
        creatorId: "usr_nima",
        assigneeId: "usr_amir",
        title: "اتصال کانال Realtime برای اعلان‌های زنده",
        description:
          "همگام‌سازی فوری تغییرات وضعیت و کامنت‌های جدید با Supabase Channel.",
        horizon: "daily",
        status: "done",
        priority: "medium",
        category: "کاری",
        ...onRelativeDay(0),
        commentsCount: 1,
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_t4",
        workspaceId: "ws_team_tech",
        creatorId: "usr_arash",
        assigneeId: "usr_sara",
        title: "مستندسازی کامپوننت‌های گلس نسخه ۲",
        description:
          "تهیه راهنمای استفاده از حاشیه شکست نور ۲ پیکسلی و کارت‌های بنتو.",
        horizon: "daily",
        status: "todo",
        priority: "low",
        category: "آموزش",
        ...onRelativeDay(0),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_tw1",
        workspaceId: "ws_team_tech",
        creatorId: "usr_arash",
        assigneeId: "usr_nima",
        title: "تست بار پایگاه داده PostgreSQL",
        description:
          "بررسی سرعت کوئری‌های فیلتر شده روی جدول tasks و task_comments.",
        horizon: "weekly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onThisWeekDay(offsetWeekDay(-1)),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_tw2",
        workspaceId: "ws_team_tech",
        creatorId: "usr_sara",
        assigneeId: "usr_amir",
        title: "بهینه‌سازی انیمیشن‌های Framer Motion",
        description:
          "کاهش جابه‌جایی اضافی لایه‌ها و حفظ نرخ ۶۰ فریم در دسکتاپ.",
        horizon: "weekly",
        status: "in_progress",
        priority: "medium",
        category: "کاری",
        ...onThisWeekDay(todayWeekdayIdx),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_tw3",
        workspaceId: "ws_team_tech",
        creatorId: "usr_arash",
        assigneeId: "usr_sara",
        title: "برگزاری جلسه مرور اسپرینت فنی",
        description: "ارزیابی تسک‌های تکمیل‌شده و برنامه‌ریزی اسپرینت بعدی.",
        horizon: "weekly",
        status: "todo",
        priority: "medium",
        category: "کاری",
        ...onThisWeekDay(offsetWeekDay(1)),
        time: "۱۶:۰۰",
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_tm1",
        workspaceId: "ws_team_tech",
        creatorId: "usr_arash",
        assigneeId: "usr_nima",
        title: "انتشار زیرساخت احراز هویت و تیم‌ها",
        description:
          "نهایی‌سازی Supabase Auth و سیستم دعوت‌نامه با ایمیل و لینک.",
        horizon: "monthly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onMonthDay(0, 8),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_tm2",
        workspaceId: "ws_team_tech",
        creatorId: "usr_arash",
        assigneeId: "usr_amir",
        title: "پایش خطاها و تست‌های یکپارچه",
        description: "تکمیل تست‌های End-to-End روی جریان‌های ساخت و ویرایش کار.",
        horizon: "monthly",
        status: "review",
        priority: "high",
        category: "کاری",
        ...onMonthDay(0, 15),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_tm3",
        workspaceId: "ws_team_tech",
        creatorId: "usr_sara",
        assigneeId: "usr_sara",
        title: "رونمایی از نسخه بتای عمومی تسک‌لاین",
        description:
          "آماده‌سازی نسخه پایدار برای اولین گروه از تیم‌های آزمایشی.",
        horizon: "monthly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onMonthDay(0, 20),
      },
      isoNow
    ),

    /* ===================== Workspace 3: پروژه مارکتینگ ===================== */
    makeTask(
      {
        id: "tsk_mk1",
        workspaceId: "ws_team_marketing",
        creatorId: "usr_mahsa",
        assigneeId: "usr_mahsa",
        assigneeIds: ["usr_mahsa", "usr_sara", "usr_arash"],
        title: "تدوین کمپین معرفی نسخه تیمی تسک‌لاین",
        description:
          "طراحی پیام‌های کلیدی، صفحه فرود و سناریوی ویدیوی معرفی محصول.",
        horizon: "daily",
        status: "in_progress",
        priority: "high",
        category: "کاری",
        ...onRelativeDay(0),
        time: "۱۲:۰۰ ظهر",
        commentsCount: 1,
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_mk2",
        workspaceId: "ws_team_marketing",
        creatorId: "usr_mahsa",
        assigneeId: "usr_sara",
        title: "طراحی بنرهای شبکه‌های اجتماعی",
        description: "ساخت ۳ اسلاید گلس‌مورفیسم هماهنگ با هویت بصری تسک‌لاین.",
        horizon: "daily",
        status: "review",
        priority: "medium",
        category: "کاری",
        ...onRelativeDay(0),
        commentsCount: 1,
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_mk3",
        workspaceId: "ws_team_marketing",
        creatorId: "usr_arash",
        assigneeId: "usr_arash",
        title: "بررسی متن خبرنامه کاربران ویژه",
        description: "ویرایش نهایی متن ایمیل معرفی قابلیت همکاری تیمی.",
        horizon: "daily",
        status: "done",
        priority: "low",
        category: "کاری",
        ...onRelativeDay(0),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_mkw1",
        workspaceId: "ws_team_marketing",
        creatorId: "usr_mahsa",
        assigneeId: "usr_mahsa",
        title: "تحلیل قیف ثبت‌نام کاربران جدید",
        description: "بررسی نرخ تبدیل صفحه فرود و بهبود پیام دعوت‌نامه‌ها.",
        horizon: "weekly",
        status: "done",
        priority: "high",
        category: "کاری",
        ...onThisWeekDay(todayWeekdayIdx),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_mkm1",
        workspaceId: "ws_team_marketing",
        creatorId: "usr_mahsa",
        assigneeId: "usr_sara",
        title: "انتشار کیس‌استادی تیم‌های پیشرو",
        description: "مصاحبه با دو تیم استارتاپی درباره استفاده از تسک‌لاین.",
        horizon: "monthly",
        status: "done",
        priority: "medium",
        category: "کاری",
        ...onMonthDay(0, 12),
      },
      isoNow
    ),
    makeTask(
      {
        id: "tsk_mkm2",
        workspaceId: "ws_team_marketing",
        creatorId: "usr_mahsa",
        assigneeId: "usr_mahsa",
        title: `گزارش عملکرد کمپین ${currentMonthName} ماه`,
        description: `جمع‌بندی نرخ جذب تیم‌ها و پیشنهاد بودجه ${nextMonthName} ماه.`,
        horizon: "monthly",
        status: "todo",
        priority: "high",
        category: "کاری",
        ...onRelativeDay(1),
      },
      isoNow
    ),
  ];
}

export const SEED_TASKS: Task[] = buildSeedTasks();

/* -------------------------------------------------------------------------- */
/* Seed Comments & Follow-Up Logs ("پیگیری و گفتگو")                           */
/* -------------------------------------------------------------------------- */

export const SEED_COMMENTS: TaskComment[] = [
  {
    id: "cmt_1",
    taskId: "tsk_d1",
    workspaceId: "ws_personal_arash",
    authorId: "usr_arash",
    body: "حاشیه ۲ پیکسلی شکست نور روی کارت‌های شیشه‌ای اضافه شد و کنتراست تایپوگرافی فونت دانا عالی شد.",
    kind: "comment",
    timeLabel: "۰۹:۴۵ صبح",
    createdAt: "2026-12-16T06:15:00Z",
  },
  {
    id: "cmt_2",
    taskId: "tsk_d1",
    workspaceId: "ws_personal_arash",
    authorId: "usr_arash",
    body: "وضعیت به «در حال انجام» تغییر یافت",
    kind: "activity",
    timeLabel: "۱۰:۱۰ صبح",
    createdAt: "2026-12-16T06:40:00Z",
  },
  {
    id: "cmt_3",
    taskId: "tsk_d2",
    workspaceId: "ws_personal_arash",
    authorId: "usr_arash",
    body: "چک‌لیست جدول‌های Supabase و سیاست‌های RLS برای ارائه در جلسه آماده است.",
    kind: "comment",
    timeLabel: "۰۹:۲۰ صبح",
    createdAt: "2026-12-16T05:50:00Z",
  },
  {
    id: "cmt_4",
    taskId: "tsk_t1",
    workspaceId: "ws_team_tech",
    authorId: "usr_nima",
    body: "سیاست‌های RLS برای جداول workspaces، tasks و task_comments پیاده‌سازی شد. لطفاً با اکانت تست بررسی کنید.",
    kind: "comment",
    timeLabel: "۱۰:۱۵ صبح",
    createdAt: "2026-12-16T06:45:00Z",
  },
  {
    id: "cmt_5",
    taskId: "tsk_t1",
    workspaceId: "ws_team_tech",
    authorId: "usr_nima",
    body: "وضعیت به «نیاز به بررسی» تغییر یافت",
    kind: "activity",
    timeLabel: "۱۰:۱۶ صبح",
    createdAt: "2026-12-16T06:46:00Z",
  },
  {
    id: "cmt_6",
    taskId: "tsk_t2",
    workspaceId: "ws_team_tech",
    authorId: "usr_sara",
    body: "آرش جان، انیمیشن باز شدن پنل گفتگو از سمت چپ خیلی نرم شده! فقط دکمه ارسال سریع را هم چک کن.",
    kind: "comment",
    timeLabel: "۱۱:۰۵ صبح",
    createdAt: "2026-12-16T07:35:00Z",
  },
  {
    id: "cmt_7",
    taskId: "tsk_t2",
    workspaceId: "ws_team_tech",
    authorId: "usr_arash",
    body: "عالیه سارا! الان دارم چیپ‌های پیگیری سریع و آواتارهای هم‌پوشان را هم نهایی می‌کنم.",
    kind: "comment",
    timeLabel: "۱۱:۲۰ صبح",
    createdAt: "2026-12-16T07:50:00Z",
  },
  {
    id: "cmt_8",
    taskId: "tsk_t3",
    workspaceId: "ws_team_tech",
    authorId: "usr_amir",
    body: "اشتراک Realtime روی کانال فضای کاری تست شد و تغییرات زیر ۲۰۰ میلی‌ثانیه همگام می‌شوند.",
    kind: "comment",
    timeLabel: "۰۹:۵۰ صبح",
    createdAt: "2026-12-16T06:20:00Z",
  },
  {
    id: "cmt_9",
    taskId: "tsk_mk1",
    workspaceId: "ws_team_marketing",
    authorId: "usr_mahsa",
    body: "پیش‌نویس اول سناریوی ویدیو آماده است؛ نظرتان درباره تیتر اصلی چیست؟",
    kind: "comment",
    timeLabel: "۱۱:۳۰ صبح",
    createdAt: "2026-12-16T08:00:00Z",
  },
  {
    id: "cmt_10",
    taskId: "tsk_mk2",
    workspaceId: "ws_team_marketing",
    authorId: "usr_sara",
    body: "هر ۳ بنر با تم شیشه‌ای جدید آپلود شدند و آماده تایید نهایی هستند.",
    kind: "comment",
    timeLabel: "۱۱:۴۵ صبح",
    createdAt: "2026-12-16T08:15:00Z",
  },
];

/* -------------------------------------------------------------------------- */
/* Seed Real-Time Notifications                                               */
/* -------------------------------------------------------------------------- */

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: "ntf_1",
    workspaceId: "ws_team_tech",
    taskId: "tsk_t2",
    actorId: "usr_sara",
    type: "assigned",
    title: "کار جدید به شما محول شد",
    message:
      "سارا کریمی «بازبینی طراحی پنل پیگیری و گفتگو» را در تیم فنی به شما سپرد.",
    isRead: false,
    timeLabel: "۵ دقیقه پیش",
    createdAt: "2026-12-16T16:00:00Z",
  },
  {
    id: "ntf_2",
    workspaceId: "ws_team_tech",
    taskId: "tsk_t1",
    actorId: "usr_nima",
    type: "status_changed",
    title: "تغییر وضعیت به «نیاز به بررسی»",
    message:
      "نیما تهرانی وضعیت «پیاده‌سازی سیاست‌های RLS در Supabase» را به‌روزرسانی کرد.",
    isRead: false,
    timeLabel: "۱۸ دقیقه پیش",
    createdAt: "2026-12-16T15:45:00Z",
  },
  {
    id: "ntf_3",
    workspaceId: "ws_team_marketing",
    taskId: "tsk_mk2",
    actorId: "usr_mahsa",
    type: "commented",
    title: "پیام پیگیری جدید در پروژه مارکتینگ",
    message:
      "سارا کریمی روی «طراحی بنرهای شبکه‌های اجتماعی» دیدگاه جدید ثبت کرد.",
    isRead: false,
    timeLabel: "۳۵ دقیقه پیش",
    createdAt: "2026-12-16T15:25:00Z",
  },
];

export const CATEGORY_COLOR_MAP: Record<
  TaskCategory,
  "sky" | "violet" | "amber" | "emerald"
> = {
  کاری: "sky",
  شخصی: "violet",
  آموزش: "amber",
  سلامتی: "emerald",
};
