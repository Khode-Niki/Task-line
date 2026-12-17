<div align="center" dir="rtl">
  <img src="./public/logo-icon-192.png" alt="لوگوی تسک‌لاین" width="96" height="96" />

  <h1>تسک‌لاین (TaskLine)</h1>
  <p><strong>اپلیکیشن مینیمال و آینده‌نگر مدیریت وظایف شخصی و تیمی با طراحی شیشه‌ای iOS 27 (Glassmorphism)</strong></p>

  <p>
    پشتیبانی کامل از زبان فارسی (RTL)، تقویم دقیق شمسی (جلالی)، گفتگوی تیمی زنده، آمار و گزارش تعاملی و نصب به‌صورت PWA روی موبایل و دسکتاپ
  </p>
</div>

---

## ویژگی‌های کلیدی

- **طراحی شیشه‌ای iOS 27 و تم‌های زنده پس‌زمینه:** ۴ تم مش‌گرادیان زنده (`شفق قطبی`، `اقیانوس تیره`، `غروب کیهانی`، `خاکستری مینیمال`)، حاشیه شکست نور ۲ پیکسلی، کنترل شدت مات‌شدگی شیشه و تراکم چیدمان.
- **داشبورد بنتو گرید همگام با تاریخ زنده امروز:** کارت‌های تعاملی **روزانه**، **هفتگی** (ماتریس ۷ روز هفته شمسی)، **ماهانه** (نقشه حرارتی و نمودار پیشرفت دایره‌ای)، **تمرکز و بازدهی** و **دسته‌بندی‌های قابل شخصی‌سازی**.
- **انتخابگر تاریخ شمسی و ساعت به سبک iOS:** مودال‌های شیشه‌ای اختصاصی با تقویم جلالی کامل (`GlassDatePickerModal`) و چرخانک ساعت/دقیقه لمسی (`GlassTimePickerModal`).
- **تقویم کامل شمسی (`تقویم`):** نمای ماهانه با کشیدن و رها کردن (Drag & Drop)، نمای تایم‌بلاکینگ هفتگی ساعتی و پنل دستورکار روزانه.
- **آمار و گزارش پیشرفته (`آمار و گزارش`):** کارت‌های KPI، نمودار مساحت روند تکمیل، نمودار حلقه‌ای دسته‌بندی‌ها، نقشه حرارتی ۱۲ هفته‌ای، عملکرد اعضای تیم و خروجی `CSV`.
- **گفتگوی تیمی یکپارچه (`گفتگوی تیمی`):** کانال‌های گروهی و پیام‌های مستقیم، منشن `@` هم‌تیمی‌ها، پیوست کارت تعاملی تسک `#` داخل پیام، تبدیل هر پیام به تسک با یک کلیک، واکنش ایموجی، ریپلای و پین.
- **ورود، ثبت‌نام ۲ مرحله‌ای و لینک دعوت تیم:** پورتال شیشه‌ای ورود/ثبت‌نام با ۱۲ آواتار کاراکتری اختصاصی و پشتیبانی از لینک دعوت اختصاصی (`/?invite=...` و `/join/[code]`).
- **آماده همکاری چندکاربره با Supabase:** اسکیمای کامل PostgreSQL به همراه سیاست‌های Row Level Security و Realtime در [`supabase/migrations/001_collaborative_workspaces.sql`](./supabase/migrations/001_collaborative_workspaces.sql).
- **واکنش‌گرا و نصب‌پذیر (PWA):** سازگار با موبایل، تبلت و دسکتاپ با نوار شناور پایین موبایل، Bottom Sheet و `manifest.json`.

---

## تکنولوژی‌ها

- **Framework:** Next.js 15 (App Router) & React 19
- **Language:** TypeScript
- **Styling & Motion:** Tailwind CSS v4 & Framer Motion
- **State Management:** Zustand (با ذخیره‌سازی پایدار `localStorage` و ساختار رابطه‌ای)
- **Icons & Typography:** Lucide React، فونت فارسی `Dana` و `Vazirmatn`
- **Backend Ready:** Supabase (Auth, PostgreSQL, RLS, Realtime)

---

## اجرای محلی پروژه

```bash
# نصب وابستگی‌ها
npm install

# اجرای سرور توسعه
npm run dev
```

سپس آدرس `http://localhost:3000` را در مرورگر باز کنید.

### اتصال اختیاری به Supabase

فایل `.env.example` را با نام `.env.local` کپی کرده و مقادیر پروژه Supabase خود را قرار دهید:

```env
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-PUBLIC-ANON-KEY
```

و فایل مهاجرت SQL موجود در `supabase/migrations/001_collaborative_workspaces.sql` را در SQL Editor پروژه Supabase اجرا کنید.

---

## دستورات مفید

```bash
npm run dev        # اجرای محیط توسعه
npm run typecheck  # بررسی تایپ‌های TypeScript
npm run build      # ساخت نسخه تولیدی
npm run start      # اجرای نسخه تولیدی
```
