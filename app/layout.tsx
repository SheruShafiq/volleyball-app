import type { Metadata } from "next";
import "./globals.css";
import Telemetry from "./telemetry";

export const metadata: Metadata = {
  title: "Rally",
  description: "Rally, a Metanoia app. Built by Sheru",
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
      <body className="antialiased">
        {children}
        <Telemetry />
      </body>
    </html>
  );
}
