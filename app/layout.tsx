import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "مساعد الطالب - الكلية التطبيقية | جامعة القصيم",
  description: "مساعد ذكي للطلاب في الكلية التطبيقية بجامعة القصيم",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body>{children}</body>
    </html>
  );
}
