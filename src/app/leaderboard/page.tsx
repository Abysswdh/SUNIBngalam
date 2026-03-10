'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { getLeaderboard, getProfile } from '@/lib/store';
import styles from './page.module.css';

export default function LeaderboardPage() {
    const [leaderboard, setLeaderboard] = useState<ReturnType<typeof getLeaderboard>>([]);
    const [tab, setTab] = useState<'weekly' | 'monthly' | 'allTime'>('weekly');
    const [profile, setProfile] = useState<ReturnType<typeof getProfile>>(null);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setLeaderboard(getLeaderboard());
        setProfile(getProfile());
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const medalIcons = ['mdi:medal-outline', 'mdi:medal-outline', 'mdi:medal-outline'];
    const medalColors = ['#FDCB6E', '#C0C0C0', '#CD7F32'];

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h2 className={styles.title}>Leaderboard</h2>
                <p className={styles.subtitle}>See how you rank among other students</p>
            </div>

            <div className={styles.tabs}>
                {(['weekly', 'monthly', 'allTime'] as const).map(t => (
                    <button key={t} className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`}
                        onClick={() => setTab(t)}>
                        {t === 'allTime' ? 'All Time' : t.charAt(0).toUpperCase() + t.slice(1)}
                    </button>
                ))}
            </div>

            {/* Top 3 Podium */}
            <div className={styles.podium}>
                {leaderboard.slice(0, 3).map((user, i) => {
                    const order = i === 0 ? 1 : i === 1 ? 0 : 2; // 2nd, 1st, 3rd arrangement
                    return (
                        <div key={user.name} className={`${styles.podiumItem} ${i === 0 ? styles.podiumFirst : ''}`}
                            style={{ order }}>
                            <div className={styles.podiumAvatar} style={{ borderColor: medalColors[i] }}>
                                <Icon icon={user.avatar} width={36} />
                                <div className={styles.podiumMedal} style={{ background: medalColors[i] }}>
                                    {i + 1}
                                </div>
                            </div>
                            <span className={styles.podiumName}>{user.name === profile?.name ? 'You' : user.name}</span>
                            <span className={styles.podiumXP}>{user.xp.toLocaleString()} XP</span>
                            <span className={styles.podiumLevel}>Lv.{user.level}</span>
                        </div>
                    );
                })}
            </div>

            {/* Full Ranking Table */}
            <div className={styles.table}>
                <div className={styles.tableHeader}>
                    <span className={styles.colRank}>Rank</span>
                    <span className={styles.colUser}>Student</span>
                    <span className={styles.colXP}>XP</span>
                    <span className={styles.colLevel}>Level</span>
                    <span className={styles.colStreak}>Streak</span>
                </div>
                {leaderboard.map(user => {
                    const isYou = user.name === profile?.name || user.name === 'You';
                    return (
                        <div key={user.name} className={`${styles.tableRow} ${isYou ? styles.rowYou : ''}`}>
                            <span className={styles.colRank}>
                                {user.rank <= 3 ? (
                                    <Icon icon={medalIcons[user.rank - 1]} width={18} style={{ color: medalColors[user.rank - 1] }} />
                                ) : (
                                    <span className={styles.rankNum}>#{user.rank}</span>
                                )}
                            </span>
                            <span className={styles.colUser}>
                                <Icon icon={user.avatar} width={24} />
                                <span>{isYou ? `${user.name} (You)` : user.name}</span>
                            </span>
                            <span className={styles.colXP}>{user.xp.toLocaleString()}</span>
                            <span className={styles.colLevel}>Lv.{user.level}</span>
                            <span className={styles.colStreak}>
                                <Icon icon="mdi:fire" width={14} style={{ color: user.streak > 7 ? '#ff6b6b' : 'var(--text-tertiary)' }} />
                                {user.streak}d
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
