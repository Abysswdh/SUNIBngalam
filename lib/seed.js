import db from "./db";

const SEED_KEY = "sunib_db_seeded";

const categories = [
  { name: "Kuliah", color: "#6366f1", icon: "📚" },
  { name: "Tugas", color: "#f59e0b", icon: "📝" },
  { name: "Organisasi", color: "#10b981", icon: "👥" },
  { name: "Pribadi", color: "#ec4899", icon: "💡" },
  { name: "Proyek", color: "#8b5cf6", icon: "🚀" },
];

const tasks = [
  {
    title: "Kumpulkan laporan Basis Data",
    category: "Tugas",
    priority: "high",
    completed: false,
    dueDate: "2026-03-10",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Baca materi Algoritma Bab 5",
    category: "Kuliah",
    priority: "medium",
    completed: false,
    dueDate: "2026-03-08",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Meeting panitia seminar IT",
    category: "Organisasi",
    priority: "medium",
    completed: false,
    dueDate: "2026-03-07",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Review PR project web portfolio",
    category: "Proyek",
    priority: "low",
    completed: true,
    dueDate: "2026-03-04",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Latihan soal UTS Statistika",
    category: "Kuliah",
    priority: "high",
    completed: false,
    dueDate: "2026-03-12",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Desain poster kegiatan kampus",
    category: "Organisasi",
    priority: "low",
    completed: true,
    dueDate: "2026-03-03",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Belajar React hooks",
    category: "Pribadi",
    priority: "medium",
    completed: false,
    dueDate: "2026-03-15",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Submit tugas Jaringan Komputer",
    category: "Tugas",
    priority: "high",
    completed: false,
    dueDate: "2026-03-09",
    createdAt: new Date().toISOString(),
  },
];

const notes = [
  {
    title: "Catatan Kuliah Basis Data",
    content:
      "## Normalisasi Database\n\n- **1NF**: Setiap kolom berisi nilai atomik\n- **2NF**: Memenuhi 1NF + tidak ada ketergantungan parsial\n- **3NF**: Memenuhi 2NF + tidak ada ketergantungan transitif\n\n### Contoh ERD\nTabel Mahasiswa → Tabel Nilai → Tabel Matakuliah",
    category: "Kuliah",
    pinned: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Ide Project Semester Depan",
    content:
      "1. Aplikasi manajemen keuangan mahasiswa\n2. Platform sharing catatan kuliah\n3. Sistem presensi otomatis dengan QR code\n\n> Cek lagi requirement dari dosen pembimbing minggu depan.",
    category: "Proyek",
    pinned: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    title: "Checklist Persiapan UTS",
    content:
      "- [ ] Statistika — Bab 1-5\n- [ ] Basis Data — Normalisasi & SQL\n- [ ] Algoritma — Searching & Sorting\n- [ ] Jaringan Komputer — Model OSI\n- [x] Matematika Diskrit — Teori Graf",
    category: "Kuliah",
    pinned: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const schedules = [
  {
    title: "Algoritma & Pemrograman",
    day: "Senin",
    startTime: "08:00",
    endTime: "10:00",
    location: "Ruang 301",
    color: "#6366f1",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Basis Data",
    day: "Senin",
    startTime: "13:00",
    endTime: "15:00",
    location: "Lab Komputer 2",
    color: "#f59e0b",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Statistika",
    day: "Selasa",
    startTime: "08:00",
    endTime: "10:00",
    location: "Ruang 205",
    color: "#10b981",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Jaringan Komputer",
    day: "Selasa",
    startTime: "13:00",
    endTime: "15:30",
    location: "Lab Jaringan",
    color: "#ec4899",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Matematika Diskrit",
    day: "Rabu",
    startTime: "10:00",
    endTime: "12:00",
    location: "Ruang 102",
    color: "#8b5cf6",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Praktikum Web",
    day: "Kamis",
    startTime: "08:00",
    endTime: "11:00",
    location: "Lab Komputer 1",
    color: "#06b6d4",
    createdAt: new Date().toISOString(),
  },
  {
    title: "Bahasa Inggris",
    day: "Jumat",
    startTime: "08:00",
    endTime: "10:00",
    location: "Ruang 401",
    color: "#f97316",
    createdAt: new Date().toISOString(),
  },
];

export async function seedDatabase() {
  // Only seed once
  if (typeof window === "undefined") return;
  if (localStorage.getItem(SEED_KEY)) return;

  try {
    const taskCount = await db.tasks.count();
    if (taskCount > 0) {
      localStorage.setItem(SEED_KEY, "true");
      return;
    }

    await db.categories.bulkAdd(categories);
    await db.tasks.bulkAdd(tasks);
    await db.notes.bulkAdd(notes);
    await db.schedules.bulkAdd(schedules);

    localStorage.setItem(SEED_KEY, "true");
    console.log("✅ Database seeded successfully");
  } catch (error) {
    console.error("❌ Error seeding database:", error);
  }
}
