import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";

const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: "نظام إدارة المدرسة الذكي | Smart School",
  description: "OOP & SOLID Smart School Management System",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${cairo.className} bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200`}>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
