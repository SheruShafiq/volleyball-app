import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Metanoia — Rally Volleyball HQ",
  description:
    "Metanoia by Sheru: your volleyball team, in sync. Plan fixtures, build lineups, track performance, score matches, and train smarter.",
  authors: [{ name: "Sheru" }],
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
