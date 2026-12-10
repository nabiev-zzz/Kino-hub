import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "KinoHub — Discover your next story",
  description: "Discover movies and series. Watch licensed titles when available in your region.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="uz" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
