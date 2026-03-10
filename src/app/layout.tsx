import type { Metadata } from "next";
import "@/styles/globals.css";
import "@/styles/console-nav.css";
import AppShell from "@/components/layout/AppShell";

export const metadata: Metadata = {
  title: "Studium — Gamified Student Productivity",
  description: "A gamified productivity platform for students. Organize tasks as quests, take notes, manage your schedule, and level up your study habits.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
