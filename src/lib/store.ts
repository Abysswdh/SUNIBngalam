'use client';

// ═══════════════════════════════════════════════════
// Studium Store — sql.js (SQLite WASM) persistence
// ═══════════════════════════════════════════════════

import initSqlJs, { type Database } from 'sql.js';

// ── Types ──
export interface UserProfile {
  id: string;
  name: string;
  avatar: string;
  level: number;
  xp: number;
  totalXP: number;
  streak: number;
  longestStreak: number;
  energy: number;
  maxEnergy: number;
  lastEnergyUpdate: number;
  lastActiveDate: string;
  totalStudyMinutes: number;
  questsCompleted: number;
  notesCreated: number;
  achievements: string[];
  joinedDate: string;
  onboardingComplete: boolean;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  color: string;
  createdAt: string;
  updatedAt: string;
  pinned: boolean;
}

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  difficulty: 'easy' | 'medium' | 'hard' | 'epic';
  xpReward: number;
  category: 'main' | 'side';
  status: 'active' | 'in-progress' | 'completed';
  subtasks: SubTask[];
  progress: number;
  createdAt: string;
  completedAt?: string;
  dueDate?: string;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  date: string;
  startTime: string;
  endTime: string;
  category: 'study' | 'deadline' | 'event' | 'break';
  color: string;
  questId?: string;
}

export interface StudySession {
  id: string;
  startedAt: string;
  duration: number;
  type: 'pomodoro' | 'free';
  completed: boolean;
}

export interface ForumPost {
  id: string;
  title: string;
  content: string;
  author: string;
  avatar: string;
  category: 'tips' | 'motivation' | 'help' | 'general';
  replies: number;
  likes: number;
  createdAt: string;
}

export interface AppSettings {
  pomodoroWork: number;
  pomodoroBreak: number;
  pomodoroLongBreak: number;
  sessionsBeforeLongBreak: number;
  soundEnabled: boolean;
  bgmEnabled: boolean;
  bgmVolume: number;
  sfxVolume: number;
  widgetConfig?: string[];
}

// ── SQLite singleton ──
let db: Database | null = null;
let dbReady = false;
let dbInitPromise: Promise<void> | null = null;

const DB_STORAGE_KEY = 'studium_sqlite_db';

function saveDB() {
  if (!db) return;
  try {
    const data = db.export();
    const arr = Array.from(data);
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(arr));
  } catch { /* quota */ }
}

async function initDB(): Promise<void> {
  if (dbReady && db) return;
  if (dbInitPromise) return dbInitPromise;

  dbInitPromise = (async () => {
    const SQL = await initSqlJs({
      locateFile: (file: string) => `https://sql.js.org/dist/${file}`,
    });

    // Try load from localStorage
    const saved = localStorage.getItem(DB_STORAGE_KEY);
    if (saved) {
      try {
        const arr = new Uint8Array(JSON.parse(saved));
        db = new SQL.Database(arr);
      } catch {
        db = new SQL.Database();
      }
    } else {
      db = new SQL.Database();
    }

    // Create tables
    db.run(`
      CREATE TABLE IF NOT EXISTS profile (
        id TEXT PRIMARY KEY,
        name TEXT, avatar TEXT, level INTEGER DEFAULT 1,
        xp INTEGER DEFAULT 0, totalXP INTEGER DEFAULT 0,
        streak INTEGER DEFAULT 0, longestStreak INTEGER DEFAULT 0,
        energy INTEGER DEFAULT 100, maxEnergy INTEGER DEFAULT 100,
        lastEnergyUpdate INTEGER, lastActiveDate TEXT,
        totalStudyMinutes INTEGER DEFAULT 0,
        questsCompleted INTEGER DEFAULT 0, notesCreated INTEGER DEFAULT 0,
        achievements TEXT DEFAULT '[]', joinedDate TEXT,
        onboardingComplete INTEGER DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS notes (
        id TEXT PRIMARY KEY, title TEXT, content TEXT,
        color TEXT, createdAt TEXT, updatedAt TEXT,
        pinned INTEGER DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS quests (
        id TEXT PRIMARY KEY, title TEXT, description TEXT,
        difficulty TEXT, xpReward INTEGER, category TEXT,
        status TEXT DEFAULT 'active', subtasks TEXT DEFAULT '[]',
        progress INTEGER DEFAULT 0, createdAt TEXT,
        completedAt TEXT, dueDate TEXT
      );
      CREATE TABLE IF NOT EXISTS events (
        id TEXT PRIMARY KEY, title TEXT, date TEXT,
        startTime TEXT, endTime TEXT, category TEXT,
        color TEXT, questId TEXT
      );
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY, startedAt TEXT,
        duration INTEGER DEFAULT 0, type TEXT,
        completed INTEGER DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS settings (
        key TEXT PRIMARY KEY, value TEXT
      );
    `);

    saveDB();
    dbReady = true;
  })();

  return dbInitPromise;
}

// ── Sync helpers (fallback to localStorage while DB loads) ──
function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// Fallback layer: use localStorage as a sync cache while sql.js loads async
function getItemSync<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch { return fallback; }
}

function setItemSync(key: string, value: unknown): void {
  if (typeof window === 'undefined') return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { }
}

// Mirror writes to both localStorage (sync) and SQLite (async)
// This ensures the app works immediately while SQLite loads
const LS_KEYS = {
  profile: 'studium_profile',
  notes: 'studium_notes',
  quests: 'studium_quests',
  events: 'studium_events',
  sessions: 'studium_sessions',
  settings: 'studium_settings',
} as const;

const NOTE_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#F43F5E', '#8B5CF6', '#EF4444', '#06B6D4', '#34D399'];

// ── Profile ──
export function getProfile(): UserProfile | null {
  return getItemSync<UserProfile | null>(LS_KEYS.profile, null);
}

export function createProfile(name: string, avatar: string): UserProfile {
  const profile: UserProfile = {
    id: generateId(), name, avatar, level: 1, xp: 0, totalXP: 0,
    streak: 0, longestStreak: 0, energy: 100, maxEnergy: 100,
    lastEnergyUpdate: Date.now(),
    lastActiveDate: new Date().toISOString().split('T')[0],
    totalStudyMinutes: 0, questsCompleted: 0, notesCreated: 0,
    achievements: [], joinedDate: new Date().toISOString(),
    onboardingComplete: true,
  };
  setItemSync(LS_KEYS.profile, profile);
  syncProfileToDB(profile);
  return profile;
}

export function updateProfile(updates: Partial<UserProfile>): UserProfile {
  const current = getProfile();
  if (!current) throw new Error('No profile found');
  const updated = { ...current, ...updates };
  setItemSync(LS_KEYS.profile, updated);
  syncProfileToDB(updated);
  return updated;
}

async function syncProfileToDB(p: UserProfile) {
  await initDB();
  if (!db) return;
  db.run(`INSERT OR REPLACE INTO profile VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, [
    p.id, p.name, p.avatar, p.level, p.xp, p.totalXP,
    p.streak, p.longestStreak, p.energy, p.maxEnergy,
    p.lastEnergyUpdate, p.lastActiveDate, p.totalStudyMinutes,
    p.questsCompleted, p.notesCreated, JSON.stringify(p.achievements),
    p.joinedDate, p.onboardingComplete ? 1 : 0
  ]);
  saveDB();
}

export function addXP(amount: number): { profile: UserProfile; leveledUp: boolean } {
  const profile = getProfile();
  if (!profile) throw new Error('No profile');
  const newTotalXP = profile.totalXP + amount;
  let leveledUp = false;
  let newLevel = profile.level;
  let remainingXP = profile.xp + amount;

  while (remainingXP >= getXPForLevel(newLevel)) {
    remainingXP -= getXPForLevel(newLevel);
    newLevel++;
    leveledUp = true;
  }

  const updated = updateProfile({ xp: remainingXP, totalXP: newTotalXP, level: newLevel });
  return { profile: updated, leveledUp };
}

export function getXPForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.2, level - 1));
}

export function updateStreak(): UserProfile {
  const profile = getProfile();
  if (!profile) throw new Error('No profile');
  const today = new Date().toISOString().split('T')[0];
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
  let newStreak = profile.streak;
  if (profile.lastActiveDate === yesterday) newStreak += 1;
  else if (profile.lastActiveDate !== today) newStreak = 1;
  return updateProfile({
    streak: newStreak,
    longestStreak: Math.max(newStreak, profile.longestStreak),
    lastActiveDate: today,
  });
}

// ── Energy ──
export function getEnergy(): number {
  const profile = getProfile();
  if (!profile) return 100;
  const elapsed = Date.now() - profile.lastEnergyUpdate;
  const regenAmount = Math.floor(elapsed / (10 * 60 * 1000)) * 5;
  const newEnergy = Math.min(profile.maxEnergy, profile.energy + regenAmount);
  if (regenAmount > 0) updateProfile({ energy: newEnergy, lastEnergyUpdate: Date.now() });
  return newEnergy;
}

export function consumeEnergy(amount: number): number {
  const current = getEnergy();
  const newEnergy = Math.max(0, current - amount);
  updateProfile({ energy: newEnergy, lastEnergyUpdate: Date.now() });
  return newEnergy;
}

// ── Notes ──
export function getNotes(): Note[] {
  return getItemSync<Note[]>(LS_KEYS.notes, []);
}

export function getNote(id: string): Note | undefined {
  return getNotes().find(n => n.id === id);
}

export function createNote(title: string = 'Untitled Note', content: string = ''): Note {
  const notes = getNotes();
  const note: Note = {
    id: generateId(), title, content,
    color: NOTE_COLORS[notes.length % NOTE_COLORS.length],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pinned: false,
  };
  notes.unshift(note);
  setItemSync(LS_KEYS.notes, notes);
  const profile = getProfile();
  if (profile) { addXP(10); updateProfile({ notesCreated: profile.notesCreated + 1 }); }
  return note;
}

export function updateNote(id: string, updates: Partial<Note>): Note {
  const notes = getNotes();
  const idx = notes.findIndex(n => n.id === id);
  if (idx === -1) throw new Error('Note not found');
  notes[idx] = { ...notes[idx], ...updates, updatedAt: new Date().toISOString() };
  setItemSync(LS_KEYS.notes, notes);
  return notes[idx];
}

export function deleteNote(id: string): void {
  setItemSync(LS_KEYS.notes, getNotes().filter(n => n.id !== id));
}

// ── Quests ──
const DIFFICULTY_XP: Record<Quest['difficulty'], number> = { easy: 25, medium: 50, hard: 100, epic: 200 };

export function getQuests(): Quest[] {
  return getItemSync<Quest[]>(LS_KEYS.quests, []);
}

export function getQuest(id: string): Quest | undefined {
  return getQuests().find(q => q.id === id);
}

export function createQuest(title: string, description: string, difficulty: Quest['difficulty'], category: Quest['category'], subtasks: string[], dueDate?: string): Quest {
  const quests = getQuests();
  const quest: Quest = {
    id: generateId(), title, description, difficulty,
    xpReward: DIFFICULTY_XP[difficulty], category, status: 'active',
    subtasks: subtasks.map(t => ({ id: generateId(), title: t, completed: false })),
    progress: 0, createdAt: new Date().toISOString(), dueDate,
  };
  quests.unshift(quest);
  setItemSync(LS_KEYS.quests, quests);
  return quest;
}

export function toggleSubtask(questId: string, subtaskId: string): Quest {
  const quests = getQuests();
  const quest = quests.find(q => q.id === questId);
  if (!quest) throw new Error('Quest not found');
  const subtask = quest.subtasks.find(s => s.id === subtaskId);
  if (subtask) subtask.completed = !subtask.completed;
  const completed = quest.subtasks.filter(s => s.completed).length;
  quest.progress = quest.subtasks.length > 0 ? Math.round((completed / quest.subtasks.length) * 100) : 0;
  if (quest.progress === 100 && quest.status !== 'completed') {
    quest.status = 'completed';
    quest.completedAt = new Date().toISOString();
    const profile = getProfile();
    if (profile) { addXP(quest.xpReward); updateProfile({ questsCompleted: profile.questsCompleted + 1 }); }
  }
  setItemSync(LS_KEYS.quests, quests);
  return quest;
}

export function deleteQuest(id: string): void {
  setItemSync(LS_KEYS.quests, getQuests().filter(q => q.id !== id));
}

export function updateQuestStatus(id: string, status: Quest['status']): Quest {
  const quests = getQuests();
  const quest = quests.find(q => q.id === id);
  if (!quest) throw new Error('Quest not found');
  quest.status = status;
  if (status === 'completed' && !quest.completedAt) {
    quest.completedAt = new Date().toISOString();
    quest.progress = 100;
    const profile = getProfile();
    if (profile) { addXP(quest.xpReward); updateProfile({ questsCompleted: profile.questsCompleted + 1 }); }
  }
  setItemSync(LS_KEYS.quests, quests);
  return quest;
}

// ── Schedule Events ──
const EVENT_COLORS: Record<ScheduleEvent['category'], string> = {
  study: '#3B82F6', deadline: '#EF4444', event: '#10B981', break: '#06B6D4',
};

export function getEvents(): ScheduleEvent[] {
  return getItemSync<ScheduleEvent[]>(LS_KEYS.events, []);
}

export function createEvent(title: string, date: string, startTime: string, endTime: string, category: ScheduleEvent['category']): ScheduleEvent {
  const events = getEvents();
  const event: ScheduleEvent = {
    id: generateId(), title, date, startTime, endTime, category,
    color: EVENT_COLORS[category],
  };
  events.push(event);
  setItemSync(LS_KEYS.events, events);
  addXP(5);
  return event;
}

export function deleteEvent(id: string): void {
  setItemSync(LS_KEYS.events, getEvents().filter(e => e.id !== id));
}

// ── Study Sessions ──
export function getSessions(): StudySession[] {
  return getItemSync<StudySession[]>(LS_KEYS.sessions, []);
}

export function startSession(type: StudySession['type']): StudySession {
  const sessions = getSessions();
  const session: StudySession = {
    id: generateId(), startedAt: new Date().toISOString(),
    duration: 0, type, completed: false,
  };
  sessions.push(session);
  setItemSync(LS_KEYS.sessions, sessions);
  return session;
}

export function completeSession(id: string, duration: number): StudySession {
  const sessions = getSessions();
  const session = sessions.find(s => s.id === id);
  if (!session) throw new Error('Session not found');
  session.duration = duration;
  session.completed = true;
  setItemSync(LS_KEYS.sessions, sessions);
  const xpEarned = Math.floor(duration / 5) * 10;
  addXP(xpEarned);
  consumeEnergy(Math.floor(duration / 5) * 3);
  const profile = getProfile();
  if (profile) updateProfile({ totalStudyMinutes: profile.totalStudyMinutes + duration });
  return session;
}

export function getTodaySessions(): StudySession[] {
  const today = new Date().toISOString().split('T')[0];
  return getSessions().filter(s => s.startedAt.startsWith(today));
}

export function getTodayStudyMinutes(): number {
  return getTodaySessions().reduce((sum, s) => sum + s.duration, 0);
}

// ── Settings ──
export function getSettings(): AppSettings {
  return getItemSync<AppSettings>(LS_KEYS.settings, {
    pomodoroWork: 25, pomodoroBreak: 5, pomodoroLongBreak: 15,
    sessionsBeforeLongBreak: 4, soundEnabled: true,
    bgmEnabled: false, bgmVolume: 0.3, sfxVolume: 0.5,
  });
}

export function updateSettings(updates: Partial<AppSettings>): AppSettings {
  const current = getSettings();
  const updated = { ...current, ...updates };
  setItemSync(LS_KEYS.settings, updated);
  return updated;
}

// ── Widget Config ──
const DEFAULT_WIDGETS = ['level', 'streak', 'energy', 'study', 'quests', 'notes', 'quickActions', 'weeklyProgress'];

export function getWidgetConfig(): string[] {
  return getItemSync<string[]>('studium_widget_config', DEFAULT_WIDGETS);
}

export function setWidgetConfig(widgets: string[]): void {
  setItemSync('studium_widget_config', widgets);
}

// ── Mock data ──
export function getForumPosts(): ForumPost[] {
  return [
    { id: '1', title: 'Best Pomodoro strategies for exam prep?', content: 'I\'ve been using 25/5 but wondering if other ratios work better...', author: 'StudyPro99', avatar: 'mdi:account-circle', category: 'tips', replies: 12, likes: 34, createdAt: '2026-03-09T14:30:00Z' },
    { id: '2', title: 'Hit a 30-day streak! Here\'s how', content: 'The secret is starting small. I began with just 15 minutes a day...', author: 'StreakMaster', avatar: 'mdi:account-circle', category: 'motivation', replies: 28, likes: 89, createdAt: '2026-03-08T10:00:00Z' },
    { id: '3', title: 'How do I stay focused during long sessions?', content: 'I keep getting distracted after about 20 minutes. Any tips?', author: 'NewLearner', avatar: 'mdi:account-circle', category: 'help', replies: 15, likes: 22, createdAt: '2026-03-09T09:15:00Z' },
    { id: '4', title: 'Quest system is a game-changer for thesis work', content: 'Breaking my thesis into subtasks as quests made it feel manageable...', author: 'ThesisWarrior', avatar: 'mdi:account-circle', category: 'tips', replies: 8, likes: 45, createdAt: '2026-03-07T16:45:00Z' },
    { id: '5', title: 'Weekly study group — who\'s in?', content: 'Thinking of starting a weekly accountability group at 8PM...', author: 'GroupStudy', avatar: 'mdi:account-circle', category: 'general', replies: 31, likes: 56, createdAt: '2026-03-06T20:00:00Z' },
    { id: '6', title: 'From level 1 to level 25 — my journey', content: 'Started using Studium two months ago. Here\'s what changed...', author: 'LevelUpKing', avatar: 'mdi:account-circle', category: 'motivation', replies: 42, likes: 112, createdAt: '2026-03-05T12:00:00Z' },
  ];
}

export function getLeaderboard(): Array<{ rank: number; name: string; avatar: string; xp: number; level: number; streak: number }> {
  const profile = getProfile();
  const users = [
    { rank: 1, name: 'AceStudier', avatar: 'mdi:account-circle', xp: 12450, level: 32, streak: 45 },
    { rank: 2, name: 'FocusMaster', avatar: 'mdi:account-circle', xp: 11200, level: 29, streak: 38 },
    { rank: 3, name: 'QuestKing', avatar: 'mdi:account-circle', xp: 10800, level: 28, streak: 52 },
    { rank: 4, name: 'StudyNinja', avatar: 'mdi:account-circle', xp: 9500, level: 25, streak: 21 },
    { rank: 5, name: 'BrainWave', avatar: 'mdi:account-circle', xp: 8900, level: 24, streak: 30 },
    { rank: 6, name: profile?.name || 'You', avatar: 'mdi:account-circle', xp: profile?.totalXP || 0, level: profile?.level || 1, streak: profile?.streak || 0 },
    { rank: 7, name: 'page_turner', avatar: 'mdi:account-circle', xp: 6200, level: 18, streak: 14 },
    { rank: 8, name: 'MidnightOwl', avatar: 'mdi:account-circle', xp: 5800, level: 17, streak: 12 },
    { rank: 9, name: 'Bookworm42', avatar: 'mdi:account-circle', xp: 4500, level: 14, streak: 8 },
    { rank: 10, name: 'FreshStart', avatar: 'mdi:account-circle', xp: 2100, level: 7, streak: 5 },
  ];
  users.sort((a, b) => b.xp - a.xp);
  return users.map((u, i) => ({ ...u, rank: i + 1 }));
}

// Initialize DB in background
if (typeof window !== 'undefined') {
  initDB().catch(() => { /* fallback to localStorage */ });
}
