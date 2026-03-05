import Dexie from "dexie";

const db = new Dexie("SUNIBngalamDB");

db.version(1).stores({
  tasks: "++id, title, category, priority, completed, dueDate, createdAt",
  notes: "++id, title, content, category, pinned, createdAt, updatedAt",
  schedules:
    "++id, title, day, startTime, endTime, location, color, createdAt",
  categories: "++id, name, color, icon",
  pomodoroSessions:
    "++id, taskId, duration, completedAt, type",
});

export default db;
