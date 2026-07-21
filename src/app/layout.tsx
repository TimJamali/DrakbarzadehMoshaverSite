import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "مرکز مشاوره تحصیلی دکتر اکبرزاده سقای",
  description:
    "مرکز تخصصی مشاوره تحصیلی با نزدیک به دو دهه تجربه - از ابتدایی تا دکترای تخصصی",
  keywords:
    "مشاوره تحصیلی، کنکور، برنامه‌ریزی درسی، دکتر اکبرزاده، مشاور تحصیلی",
  openGraph: {
    title: "مرکز مشاوره تحصیلی دکتر اکبرزاده سقای",
    description: "نزدیک به دو دهه تجربه در مشاوره تحصیلی از ابتدایی تا دکتری",
    locale: "fa_IR",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <head>
        <link
          href="https://cdn.jsdelivr.net/gh/rastikerdar/vazirmatn@v33.003/Vazirmatn-font-face.css"
          rel="stylesheet"
          type="text/css"
        />
        <link
          rel="stylesheet"
          href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css"
        />
        <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
      </head>
      <body>{children}</body>
    </html>
  );
}
