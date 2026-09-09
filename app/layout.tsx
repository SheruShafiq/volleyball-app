import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rally — Volleyball Team HQ",
  description: "Your volleyball team, in sync. Plan fixtures, build lineups, track performance, score matches, and train smarter.",
  other: {
    "codex-preview": "development",
  },
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
