import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Vazirmatn } from "next/font/google";
import "./globals.css";

const dana = localFont({
  src: [
    {
      path: "./fonts/Dana-Medium.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/Dana-Medium.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/Dana-Bold.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/Dana-Heavy.woff2",
      weight: "800",
      style: "normal",
    },
  ],
  variable: "--font-dana",
  display: "swap",
  fallback: ["Vazirmatn", "system-ui", "sans-serif"],
});

const vazirmatn = Vazirmatn({
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  variable: "--font-vazirmatn",
  display: "swap",
});

export const metadata: Metadata = {
  title: "مدیریت وظایف تسک‌لاین - TaskLine",
  description:
    "تسک‌لاین؛ اپلیکیشن دسکتاپ و موبایل مینیمال و آینده‌نگر برای مدیریت وظایف شخصی و تیمی با طراحی گلس‌مورفیسم.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "تسک‌لاین",
  },
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png", sizes: "64x64" },
      { url: "/logo-icon-192.png", type: "image/png", sizes: "192x192" },
    ],
    shortcut: "/favicon.png",
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: "#141d38",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={`${dana.variable} ${vazirmatn.variable}`}
    >
      <body className="font-sans antialiased selection:bg-cyan-300/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
