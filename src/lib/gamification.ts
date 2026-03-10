'use client';

// ═══════════════════════════════════════════════════
// Gamification Engine — V3 Game-style palette
// ═══════════════════════════════════════════════════

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string;
    xpReward: number;
    condition: string;
}

export const ACHIEVEMENTS: Achievement[] = [
    { id: 'first_note', title: 'First Words', description: 'Create your first note', icon: 'mdi:notebook-edit', xpReward: 20, condition: 'notesCreated >= 1' },
    { id: 'note_taker', title: 'Note Taker', description: 'Create 10 notes', icon: 'mdi:notebook-multiple', xpReward: 50, condition: 'notesCreated >= 10' },
    { id: 'first_quest', title: 'Adventurer', description: 'Complete your first quest', icon: 'mdi:sword', xpReward: 30, condition: 'questsCompleted >= 1' },
    { id: 'quest_master', title: 'Quest Master', description: 'Complete 10 quests', icon: 'mdi:sword-cross', xpReward: 100, condition: 'questsCompleted >= 10' },
    { id: 'streak_3', title: 'Consistent', description: 'Maintain a 3-day streak', icon: 'mdi:fire', xpReward: 30, condition: 'streak >= 3' },
    { id: 'streak_7', title: 'On Fire', description: 'Maintain a 7-day streak', icon: 'mdi:fire-circle', xpReward: 75, condition: 'streak >= 7' },
    { id: 'streak_30', title: 'Unstoppable', description: 'Maintain a 30-day streak', icon: 'mdi:trophy-award', xpReward: 300, condition: 'streak >= 30' },
    { id: 'first_session', title: 'Focus Mode', description: 'Complete a study session', icon: 'mdi:timer', xpReward: 20, condition: 'totalStudyMinutes >= 25' },
    { id: 'study_hour', title: 'Hour of Power', description: 'Study for 60 minutes total', icon: 'mdi:clock-fast', xpReward: 50, condition: 'totalStudyMinutes >= 60' },
    { id: 'study_10h', title: 'Scholar', description: 'Study for 10 hours total', icon: 'mdi:school', xpReward: 200, condition: 'totalStudyMinutes >= 600' },
    { id: 'level_5', title: 'Rising Star', description: 'Reach level 5', icon: 'mdi:star-rising', xpReward: 50, condition: 'level >= 5' },
    { id: 'level_10', title: 'Veteran', description: 'Reach level 10', icon: 'mdi:star-shooting', xpReward: 100, condition: 'level >= 10' },
];

export function getLevelTitle(level: number): string {
    if (level <= 3) return 'Novice Student';
    if (level <= 6) return 'Apprentice Learner';
    if (level <= 10) return 'Dedicated Scholar';
    if (level <= 15) return 'Knowledge Seeker';
    if (level <= 20) return 'Wisdom Keeper';
    if (level <= 30) return 'Grand Master';
    return 'Legendary Scholar';
}

export function getDifficultyColor(difficulty: string): string {
    switch (difficulty) {
        case 'easy': return '#10B981';
        case 'medium': return '#F59E0B';
        case 'hard': return '#EF4444';
        case 'epic': return '#8B5CF6';
        default: return '#64748B';
    }
}

export function getDifficultyIcon(difficulty: string): string {
    switch (difficulty) {
        case 'easy': return 'mdi:star-outline';
        case 'medium': return 'mdi:star-half-full';
        case 'hard': return 'mdi:star';
        case 'epic': return 'mdi:star-shooting';
        default: return 'mdi:star-outline';
    }
}

export function getEnergyStatus(energy: number): { label: string; color: string; icon: string } {
    if (energy >= 80) return { label: 'Fully Charged', color: '#10B981', icon: 'mdi:battery-high' };
    if (energy >= 50) return { label: 'Good', color: '#F59E0B', icon: 'mdi:battery-medium' };
    if (energy >= 20) return { label: 'Low', color: '#EF4444', icon: 'mdi:battery-low' };
    return { label: 'Exhausted', color: '#F43F5E', icon: 'mdi:battery-alert' };
}

export function formatStudyTime(minutes: number): string {
    if (minutes < 60) return `${minutes}m`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function getStreakEmoji(streak: number): string {
    if (streak >= 30) return 'mdi:fire-circle';
    if (streak >= 7) return 'mdi:fire';
    return 'mdi:fire';
}
