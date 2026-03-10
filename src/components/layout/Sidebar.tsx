'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.css';

interface NavItem {
    icon: string;
    label: string;
    path: string;
    shortcut: string;
}

const NAV_ITEMS: NavItem[] = [
    { icon: 'mdi:view-dashboard', label: 'Dashboard', path: '/dashboard', shortcut: '1' },
    { icon: 'mdi:notebook-edit-outline', label: 'Notes', path: '/notes', shortcut: '2' },
    { icon: 'mdi:sword-cross', label: 'Quests', path: '/quests', shortcut: '3' },
    { icon: 'mdi:calendar-month', label: 'Schedule', path: '/schedule', shortcut: '4' },
    { icon: 'mdi:desk-lamp', label: 'Study Room', path: '/study-room', shortcut: '5' },
];

const SECONDARY_ITEMS: NavItem[] = [
    { icon: 'mdi:trophy-outline', label: 'Leaderboard', path: '/leaderboard', shortcut: '6' },
    { icon: 'mdi:sword', label: 'Duels', path: '/duel', shortcut: '7' },
    { icon: 'mdi:shield-sword', label: 'Guild', path: '/guild', shortcut: '8' },
    { icon: 'mdi:book-open-page-variant', label: 'Guide', path: '/guide', shortcut: 'G' },
];

const BOTTOM_ITEMS: NavItem[] = [
    { icon: 'mdi:account-circle-outline', label: 'Profile', path: '/profile', shortcut: '9' },
    { icon: 'mdi:cog-outline', label: 'Settings', path: '/settings', shortcut: '0' },
];

// Mobile bottom bar shows 5 key items
const MOBILE_ITEMS: NavItem[] = [
    NAV_ITEMS[0], // Dashboard
    NAV_ITEMS[2], // Quests
    NAV_ITEMS[4], // Study Room
    SECONDARY_ITEMS[2], // Guild
    BOTTOM_ITEMS[0], // Profile
];

export default function Sidebar() {
    const pathname = usePathname();
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

    const allItems = [...NAV_ITEMS, ...SECONDARY_ITEMS, ...BOTTOM_ITEMS];

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) return;
            const item = allItems.find(i => i.shortcut === e.key);
            if (item) window.location.href = item.path;
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const isActive = (path: string) => pathname.startsWith(path);

    const renderItem = (item: NavItem, index: number) => (
        <Link key={item.path} href={item.path}
            className={`${styles.navItem} ${isActive(item.path) ? styles.active : ''}`}
            onMouseEnter={() => setHoveredIndex(index)}
            onMouseLeave={() => setHoveredIndex(null)}>
            <div className={styles.iconWrap}>
                <Icon icon={item.icon} width={20} height={20} />
                {isActive(item.path) && <div className={styles.activePill} />}
            </div>
            <span className={styles.label}>{item.label}</span>
            <span className={styles.shortcutBadge}>{item.shortcut}</span>
        </Link>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <nav className={styles.sidebar}>
                <div className={styles.logo}>
                    <Icon icon="mdi:school" width={24} height={24} />
                    <span className={styles.logoText}>Studium</span>
                </div>

                <div className={styles.mainNav}>
                    {NAV_ITEMS.map((item, i) => renderItem(item, i))}
                </div>

                <div className={styles.divider} />

                <div className={styles.secondaryNav}>
                    {SECONDARY_ITEMS.map((item, i) => renderItem(item, NAV_ITEMS.length + i))}
                </div>

                <div className={styles.spacer} />

                <div className={styles.bottomNav}>
                    {BOTTOM_ITEMS.map((item, i) => renderItem(item, NAV_ITEMS.length + SECONDARY_ITEMS.length + i))}
                </div>
            </nav>

            {/* Mobile bottom tab bar */}
            <nav className={styles.mobileBar}>
                {MOBILE_ITEMS.map(item => (
                    <Link key={item.path} href={item.path}
                        className={`${styles.mobileTab} ${isActive(item.path) ? styles.mobileActive : ''}`}>
                        <Icon icon={item.icon} width={22} height={22} />
                        <span>{item.label}</span>
                    </Link>
                ))}
            </nav>
        </>
    );
}
