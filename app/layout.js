import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import DatabaseProvider from "@/components/DatabaseProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "StudyHub — SUNIB Ngalam",
  description:
    "Platform produktivitas untuk mahasiswa SUNIB Ngalam. Kelola tugas, jadwal, catatan, dan fokus belajar dalam satu tempat.",
  keywords: ["productivity", "student", "SUNIB", "Ngalam", "study", "tasks"],
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <DatabaseProvider>{children}</DatabaseProvider>
      </body>
    </html>
  );
}
