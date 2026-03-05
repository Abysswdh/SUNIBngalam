"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import db from "@/lib/db";
import mockUser from "@/lib/user";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalTasks: 0,
    completedTasks: 0,
    pendingTasks: 0,
    totalNotes: 0,
    todaySchedules: 0,
  });
  const [upcomingTasks, setUpcomingTasks] = useState([]);
  const [recentNotes, setRecentNotes] = useState([]);
  const [todaySchedule, setTodaySchedule] = useState([]);

  useEffect(() => {
    async function loadDashboardData() {
      const tasks = await db.tasks.toArray();
      const notes = await db.notes.toArray();
      const schedules = await db.schedules.toArray();

      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      const todayName = days[new Date().getDay()];

      const completed = tasks.filter((t) => t.completed).length;
      const todaySch = schedules.filter((s) => s.day === todayName);

      setStats({
        totalTasks: tasks.length,
        completedTasks: completed,
        pendingTasks: tasks.length - completed,
        totalNotes: notes.length,
        todaySchedules: todaySch.length,
      });

      setUpcomingTasks(
        tasks
          .filter((t) => !t.completed)
          .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
          .slice(0, 5)
      );

      setRecentNotes(
        notes.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 3)
      );

      setTodaySchedule(
        todaySch.sort((a, b) => a.startTime.localeCompare(b.startTime))
      );
    }

    loadDashboardData();
  }, []);

  const completionPercent =
    stats.totalTasks > 0
      ? Math.round((stats.completedTasks / stats.totalTasks) * 100)
      : 0;

  const priorityColors = {
    high: "text-red-400 bg-red-400/10 border-red-400/20",
    medium: "text-amber-400 bg-amber-400/10 border-amber-400/20",
    low: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  };

  const priorityLabels = {
    high: "Tinggi",
    medium: "Sedang",
    low: "Rendah",
  };

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Selamat Pagi";
    if (hour < 17) return "Selamat Siang";
    if (hour < 21) return "Selamat Sore";
    return "Selamat Malam";
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Decorative gradient orbs */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-indigo-500/10 blur-[100px]" />
        <div className="absolute -bottom-40 -left-40 h-80 w-80 rounded-full bg-purple-500/10 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-10 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="animated-border rounded-full p-[2px]">
                <Image
                  src={mockUser.avatar}
                  alt="Avatar"
                  width={48}
                  height={48}
                  className="rounded-full bg-surface"
                />
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-[var(--background)] bg-emerald-500" />
            </div>
            <div>
              <p className="text-sm text-muted">{greeting()} 👋</p>
              <h1 className="text-xl font-semibold">{mockUser.name}</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="glass rounded-full px-3 py-1.5 text-xs text-muted">
              {mockUser.university} • Semester {mockUser.semester}
            </span>
          </div>
        </header>

        {/* Stats Grid */}
        <section className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4 stagger-children">
          <StatCard
            icon="📋"
            label="Total Tugas"
            value={stats.totalTasks}
            color="indigo"
          />
          <StatCard
            icon="✅"
            label="Selesai"
            value={stats.completedTasks}
            color="emerald"
          />
          <StatCard
            icon="⏳"
            label="Pending"
            value={stats.pendingTasks}
            color="amber"
          />
          <StatCard
            icon="📝"
            label="Catatan"
            value={stats.totalNotes}
            color="purple"
          />
        </section>

        {/* Progress Bar */}
        <section className="mb-8 animate-fade-in" style={{ animationDelay: "0.3s" }}>
          <div className="glass rounded-2xl p-6">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-medium text-zinc-300">
                Progress Tugas
              </h2>
              <span className="gradient-text text-sm font-semibold">
                {completionPercent}%
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
              <div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-1000 ease-out"
                style={{ width: `${completionPercent}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-muted">
              {stats.completedTasks} dari {stats.totalTasks} tugas telah
              diselesaikan
            </p>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Upcoming Tasks */}
          <section className="lg:col-span-2 animate-fade-in" style={{ animationDelay: "0.4s" }}>
            <div className="glass rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <span>🎯</span> Tugas Mendatang
                </h2>
                <span className="rounded-full bg-accent-subtle px-2.5 py-0.5 text-xs font-medium text-accent">
                  {upcomingTasks.length} tugas
                </span>
              </div>
              <div className="space-y-3 stagger-children">
                {upcomingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="card-hover flex items-center gap-4 rounded-xl bg-zinc-900/50 p-4 border border-zinc-800/50"
                  >
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border text-xs font-medium ${
                        priorityColors[task.priority]
                      }`}
                    >
                      {priorityLabels[task.priority][0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {task.title}
                      </p>
                      <p className="text-xs text-muted">{task.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-muted">
                        {new Date(task.dueDate).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                {upcomingTasks.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted">
                    🎉 Semua tugas selesai!
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Today's Schedule */}
          <section className="animate-fade-in" style={{ animationDelay: "0.5s" }}>
            <div className="glass rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <span>📅</span> Jadwal Hari Ini
                </h2>
              </div>
              <div className="space-y-3 stagger-children">
                {todaySchedule.map((sch) => (
                  <div
                    key={sch.id}
                    className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <div
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: sch.color }}
                      />
                      <p className="text-sm font-medium">{sch.title}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-muted">
                      <span>🕐 {sch.startTime} – {sch.endTime}</span>
                      <span>📍 {sch.location}</span>
                    </div>
                  </div>
                ))}
                {todaySchedule.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted">
                    😌 Tidak ada jadwal hari ini
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Recent Notes */}
        <section className="mt-6 animate-fade-in" style={{ animationDelay: "0.6s" }}>
          <div className="glass rounded-2xl p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <span>📒</span> Catatan Terbaru
              </h2>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 stagger-children">
              {recentNotes.map((note) => (
                <div
                  key={note.id}
                  className="card-hover rounded-xl border border-zinc-800/50 bg-zinc-900/50 p-4"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <h3 className="truncate text-sm font-semibold">
                      {note.title}
                    </h3>
                    {note.pinned && (
                      <span className="text-xs" title="Pinned">
                        📌
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-3 text-xs leading-relaxed text-muted">
                    {note.content.replace(/[#*>\-\[\]]/g, "").slice(0, 120)}...
                  </p>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="rounded-full bg-accent-subtle px-2 py-0.5 text-[10px] text-accent">
                      {note.category}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-12 text-center">
          <p className="text-xs text-muted">
            StudyHub © 2026 — SUNIB Ngalam
          </p>
        </footer>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  const colorMap = {
    indigo: "from-indigo-500/20 to-indigo-500/5 border-indigo-500/20",
    emerald: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/20",
    amber: "from-amber-500/20 to-amber-500/5 border-amber-500/20",
    purple: "from-purple-500/20 to-purple-500/5 border-purple-500/20",
  };

  return (
    <div
      className={`card-hover rounded-2xl border bg-gradient-to-br p-5 ${colorMap[color]}`}
    >
      <div className="mb-2 text-2xl">{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted">{label}</p>
    </div>
  );
}
