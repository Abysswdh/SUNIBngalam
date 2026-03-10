'use client';

import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';
import { usePathname } from 'next/navigation';
import { getProfile, getEnergy, getXPForLevel } from '@/lib/store';
import { getEnergyStatus } from '@/lib/gamification';
import styles from './TopBar.module.css';

const SECTION_TITLES: Record<string, { title: string; icon: string }> = {
    '/dashboard': { title: 'Command Center', icon: 'mdi:view-dashboard' },
    '/notes': { title: 'Notes', icon: 'mdi:notebook-edit-outline' },
    '/quests': { title: 'Quests', icon: 'mdi:sword-cross' },
    '/schedule': { title: 'Schedule', icon: 'mdi:calendar-month' },
    '/study-room': { title: 'Study Room', icon: 'mdi:desk-lamp' },
    '/leaderboard': { title: 'Leaderboard', icon: 'mdi:trophy-outline' },
    '/duel': { title: 'Duels', icon: 'mdi:sword' },
    '/guild': { title: 'Guild Center', icon: 'mdi:shield-sword' },
    '/guide': { title: 'How It Works', icon: 'mdi:book-open-page-variant' },
    '/profile': { title: 'Profile', icon: 'mdi:account-circle-outline' },
    '/settings': { title: 'Settings', icon: 'mdi:cog-outline' },
};

export default function TopBar() {
    const pathname = usePathname();
    const [profile, setProfile] = useState<ReturnType<typeof getProfile>>(null);
    const [energy, setEnergy] = useState(100);

    useEffect(() => {
        setProfile(getProfile());
        setEnergy(getEnergy());
        const interval = setInterval(() => {
            setProfile(getProfile());
            setEnergy(getEnergy());
        }, 10000);
        return () => clearInterval(interval);
    }, [pathname]);

    const sectionKey = Object.keys(SECTION_TITLES).find(k => pathname.startsWith(k)) || '/dashboard';
    const section = SECTION_TITLES[sectionKey];

    if (!profile) return null;

    const xpForLevel = getXPForLevel(profile.level);
    const xpProgress = (profile.xp / xpForLevel) * 100;
    const energyStatus = getEnergyStatus(energy);

    return (
        <header className={styles.topbar}>
            <div className={styles.sectionInfo}>
                <Icon icon={section.icon} width={20} height={20} className={styles.sectionIcon} />
                <h1 className={styles.sectionTitle}>{section.title}</h1>
            </div>

            <div className={styles.stats}>
                {/* Streak */}
                <div className={styles.statItem} title={`${profile.streak} day streak`}>
                    <Icon icon="mdi:fire" width={16} height={16} style={{ color: profile.streak > 0 ? '#EF4444' : 'var(--text-tertiary)' }} />
                    <span className={styles.statValue}>{profile.streak}</span>
                </div>

                {/* Energy */}
                <div className={styles.statItem} title={`Energy: ${energy}%`}>
                    <Icon icon={energyStatus.icon} width={16} height={16} style={{ color: energyStatus.color }} />
                    <div className={styles.energyBar}>
                        <div className={styles.energyFill} style={{ width: `${energy}%`, background: energyStatus.color }} />
                    </div>
                </div>

                {/* Level & XP */}
                <div className={styles.levelBadge}>
                    <div className={styles.levelNumber}>
                        <Icon icon="mdi:star-four-points" width={12} height={12} />
                        Lv.{profile.level}
                    </div>
                    <div className={styles.xpBar}>
                        <div className={styles.xpFill} style={{ width: `${xpProgress}%` }} />
                    </div>
                    <span className={styles.xpText}>{profile.xp}/{xpForLevel}</span>
                </div>
            </div>
        </header>
    );
}
