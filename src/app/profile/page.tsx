'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { getProfile, getQuests, getNotes, getSessions, getXPForLevel } from '@/lib/store';
import { getLevelTitle, ACHIEVEMENTS, formatStudyTime } from '@/lib/gamification';
import styles from './page.module.css';

export default function ProfilePage() {
    const [profile, setProfile] = useState<ReturnType<typeof getProfile>>(null);
    const [stats, setStats] = useState({ notes: 0, quests: 0, sessions: 0 });
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const p = getProfile();
        setProfile(p);
        setStats({
            notes: getNotes().length,
            quests: getQuests().length,
            sessions: getSessions().filter(s => s.completed).length,
        });
        setMounted(true);
    }, []);

    if (!mounted || !profile) return null;

    const xpForLevel = getXPForLevel(profile.level);
    const xpPercent = Math.round((profile.xp / xpForLevel) * 100);

    // Activity heatmap — mock last 12 weeks
    const heatmapData: number[] = [];
    for (let i = 0; i < 84; i++) {
        heatmapData.push(Math.random() > 0.4 ? Math.floor(Math.random() * 4) : 0);
    }

    return (
        <div className={styles.page}>
            {/* Profile Header */}
            <div className={styles.profileHeader}>
                <div className={styles.avatarLarge}>
                    <Icon icon={profile.avatar} width={56} />
                </div>
                <div className={styles.profileInfo}>
                    <h1 className={styles.name}>{profile.name}</h1>
                    <p className={styles.levelTitle}>{getLevelTitle(profile.level)} · Level {profile.level}</p>
                    <div className={styles.xpBarWrap}>
                        <div className={styles.xpBarLg}>
                            <div className={styles.xpFillLg} style={{ width: `${xpPercent}%` }} />
                        </div>
                        <span className={styles.xpText}>{profile.xp}/{xpForLevel} XP</span>
                    </div>
                </div>
                <div className={styles.joinDate}>
                    <Icon icon="mdi:calendar-check" width={16} />
                    Joined {new Date(profile.joinedDate).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </div>
            </div>

            {/* Stats Grid */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <Icon icon="mdi:star-four-points" width={24} style={{ color: 'var(--color-primary)' }} />
                    <span className={styles.statValue}>{profile.totalXP.toLocaleString()}</span>
                    <span className={styles.statLabel}>Total XP</span>
                </div>
                <div className={styles.statCard}>
                    <Icon icon="mdi:clock-outline" width={24} style={{ color: 'var(--color-success)' }} />
                    <span className={styles.statValue}>{formatStudyTime(profile.totalStudyMinutes)}</span>
                    <span className={styles.statLabel}>Study Time</span>
                </div>
                <div className={styles.statCard}>
                    <Icon icon="mdi:sword-cross" width={24} style={{ color: 'var(--color-primary)' }} />
                    <span className={styles.statValue}>{profile.questsCompleted}</span>
                    <span className={styles.statLabel}>Quests Done</span>
                </div>
                <div className={styles.statCard}>
                    <Icon icon="mdi:fire" width={24} style={{ color: '#ff6b6b' }} />
                    <span className={styles.statValue}>{profile.longestStreak}</span>
                    <span className={styles.statLabel}>Best Streak</span>
                </div>
                <div className={styles.statCard}>
                    <Icon icon="mdi:notebook-outline" width={24} style={{ color: 'var(--color-xp-dark)' }} />
                    <span className={styles.statValue}>{stats.notes}</span>
                    <span className={styles.statLabel}>Notes</span>
                </div>
                <div className={styles.statCard}>
                    <Icon icon="mdi:timer-check" width={24} style={{ color: 'var(--color-info)' }} />
                    <span className={styles.statValue}>{stats.sessions}</span>
                    <span className={styles.statLabel}>Sessions</span>
                </div>
            </div>

            {/* Activity Heatmap */}
            <div className={styles.section}>
                <h3 className={styles.sectionTitle}>
                    <Icon icon="mdi:chart-timeline-variant" width={20} />
                    Activity
                </h3>
                <div className={styles.heatmap}>
                    {heatmapData.map((val, i) => (
                        <div key={i} className={styles.heatmapCell} style={{
                            background: val === 0 ? 'var(--bg-input)' :
                                val === 1 ? 'rgba(59,130,246,0.15)' :
                                    val === 2 ? 'rgba(59,130,246,0.35)' :
                                        'rgba(59,130,246,0.65)',
                        }} />
                    ))}
                </div>
                <div className={styles.heatmapLegend}>
                    <span>Less</span>
                    <div className={styles.heatmapCell} style={{ background: 'var(--bg-input)' }} />
                    <div className={styles.heatmapCell} style={{ background: 'rgba(59,130,246,0.15)' }} />
                    <div className={styles.heatmapCell} style={{ background: 'rgba(59,130,246,0.35)' }} />
                    <div className={styles.heatmapCell} style={{ background: 'rgba(59,130,246,0.65)' }} />
                    <span>More</span>
                </div>
            </div>

            {/* Achievements */}
            <div className={styles.section}>
                <h3 className={styles.sectionTitle}>
                    <Icon icon="mdi:trophy-outline" width={20} />
                    Achievements
                </h3>
                <div className={styles.achievementGrid}>
                    {ACHIEVEMENTS.map(a => {
                        const unlocked = profile.achievements.includes(a.id);
                        return (
                            <div key={a.id} className={`${styles.achievementCard} ${unlocked ? styles.unlocked : ''}`}>
                                <div className={styles.achieveIcon}>
                                    <Icon icon={a.icon} width={24} />
                                </div>
                                <div className={styles.achieveInfo}>
                                    <span className={styles.achieveTitle}>{a.title}</span>
                                    <span className={styles.achieveDesc}>{a.description}</span>
                                </div>
                                <span className={styles.achieveXP}>+{a.xpReward} XP</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
