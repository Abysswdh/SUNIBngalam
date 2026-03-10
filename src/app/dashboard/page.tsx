'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { getProfile, getQuests, getNotes, getEnergy, getTodayStudyMinutes, getXPForLevel, updateStreak, getWidgetConfig, setWidgetConfig } from '@/lib/store';
import { formatStudyTime, getEnergyStatus, getLevelTitle } from '@/lib/gamification';
import { useConsoleNavigation } from '@/hooks/useConsoleNavigation';
import styles from './page.module.css';

const ALL_WIDGETS = [
    { key: 'level', label: 'Level Progress', icon: 'mdi:star-four-points' },
    { key: 'streak', label: 'Streak', icon: 'mdi:fire' },
    { key: 'energy', label: 'Energy', icon: 'mdi:battery-high' },
    { key: 'study', label: 'Study Today', icon: 'mdi:timer-outline' },
    { key: 'quests', label: 'Active Quests', icon: 'mdi:sword-cross' },
    { key: 'notes', label: 'Recent Notes', icon: 'mdi:notebook-edit-outline' },
    { key: 'quickActions', label: 'Quick Actions', icon: 'mdi:lightning-bolt' },
    { key: 'weeklyProgress', label: 'Weekly Progress', icon: 'mdi:chart-bar' },
    { key: 'schedule', label: 'Upcoming Events', icon: 'mdi:calendar-month' },
];

export default function DashboardPage() {
    const [profile, setProfile] = useState<ReturnType<typeof getProfile>>(null);
    const [energy, setEnergy] = useState(100);
    const [studyMinutes, setStudyMinutes] = useState(0);
    const [activeQuests, setActiveQuests] = useState<ReturnType<typeof getQuests>>([]);
    const [recentNotes, setRecentNotes] = useState<ReturnType<typeof getNotes>>([]);
    const [mounted, setMounted] = useState(false);
    const [showCustomize, setShowCustomize] = useState(false);
    const [widgets, setWidgets] = useState<string[]>([]);

    useEffect(() => {
        updateStreak();
        const p = getProfile();
        setProfile(p);
        setEnergy(getEnergy());
        setStudyMinutes(getTodayStudyMinutes());
        setActiveQuests(getQuests().filter(q => q.status === 'active').slice(0, 4));
        setRecentNotes(getNotes().slice(0, 3));
        setWidgets(getWidgetConfig());
        setMounted(true);
    }, []);

    const { getItemProps, containerRef } = useConsoleNavigation({
        gridColumns: 4, itemCount: widgets.length,
        onSelect: (i) => {
            if (widgets[i] === 'quests') window.location.href = '/quests';
            if (widgets[i] === 'notes') window.location.href = '/notes';
        },
    });

    const toggleWidget = (key: string) => {
        const next = widgets.includes(key)
            ? widgets.filter(w => w !== key)
            : [...widgets, key];
        setWidgets(next);
        setWidgetConfig(next);
    };

    if (!mounted || !profile) return null;

    const xpForLevel = getXPForLevel(profile.level);
    const xpPercent = Math.round((profile.xp / xpForLevel) * 100);
    const energyStatus = getEnergyStatus(energy);
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekData = [45, 30, 60, 25, 80, 20, studyMinutes || 0];

    const renderWidget = (key: string, idx: number) => {
        switch (key) {
            case 'level':
                return (
                    <div className={`${styles.widget} ${styles.widgetAccent}`} {...getItemProps(idx)} key={key}>
                        <div className={styles.wHead}>
                            <Icon icon="mdi:star-four-points" width={16} />
                            <span>Level {profile.level}</span>
                        </div>
                        <div className={styles.levelRow}>
                            <div className={styles.levelCircle}>
                                <svg viewBox="0 0 80 80">
                                    <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="5" />
                                    <circle cx="40" cy="40" r="34" fill="none" stroke="white" strokeWidth="5"
                                        strokeDasharray={`${xpPercent * 2.14} ${214 - xpPercent * 2.14}`}
                                        strokeDashoffset="53" strokeLinecap="round"
                                        style={{ transition: 'stroke-dasharray 0.8s ease' }} />
                                </svg>
                                <span className={styles.levelNum}>{profile.level}</span>
                            </div>
                            <div className={styles.levelInfo}>
                                <span className={styles.levelTitle}>{getLevelTitle(profile.level)}</span>
                                <span className={styles.levelXp}>{profile.xp}/{xpForLevel} XP</span>
                                <div className={styles.xpBarInline}>
                                    <div className={styles.xpFillInline} style={{ width: `${xpPercent}%` }} />
                                </div>
                            </div>
                        </div>
                    </div>
                );
            case 'streak':
                return (
                    <div className={styles.widget} {...getItemProps(idx)} key={key}>
                        <div className={styles.wHead}>
                            <Icon icon="mdi:fire" width={16} style={{ color: '#EF4444' }} />
                            <span>Streak</span>
                        </div>
                        <div className={styles.statBig}>
                            <span className={styles.statNum}>{profile.streak}</span>
                            <span className={styles.statUnit}>days</span>
                        </div>
                        <p className={styles.wMeta}>Best: {profile.longestStreak} days</p>
                    </div>
                );
            case 'energy':
                return (
                    <div className={styles.widget} {...getItemProps(idx)} key={key}>
                        <div className={styles.wHead}>
                            <Icon icon={energyStatus.icon} width={16} style={{ color: energyStatus.color }} />
                            <span>Energy</span>
                        </div>
                        <div className={styles.statBig}>
                            <span className={styles.statNum} style={{ color: energyStatus.color }}>{energy}</span>
                            <span className={styles.statUnit}>%</span>
                        </div>
                        <div className={styles.barLarge}>
                            <div className={styles.barFill} style={{ width: `${energy}%`, background: energyStatus.color }} />
                        </div>
                        <p className={styles.wMeta}>{energyStatus.label}</p>
                    </div>
                );
            case 'study':
                return (
                    <div className={styles.widget} {...getItemProps(idx)} key={key}>
                        <div className={styles.wHead}>
                            <Icon icon="mdi:timer-outline" width={16} style={{ color: '#58CC02' }} />
                            <span>Study Today</span>
                        </div>
                        <div className={styles.statBig}>
                            <span className={styles.statNum}>{formatStudyTime(studyMinutes) || '0m'}</span>
                        </div>
                        <Link href="/study-room" className={styles.wAction}>
                            <Icon icon="mdi:play-circle" width={14} /> Start Session
                        </Link>
                    </div>
                );
            case 'quests':
                return (
                    <div className={`${styles.widget} ${styles.widgetWide}`} {...getItemProps(idx)} key={key}>
                        <div className={styles.wHead}>
                            <Icon icon="mdi:sword-cross" width={16} style={{ color: 'var(--color-primary)' }} />
                            <span>Active Quests</span>
                            <Link href="/quests" className={styles.viewAll}>View All</Link>
                        </div>
                        {activeQuests.length > 0 ? (
                            <div className={styles.questList}>
                                {activeQuests.map(q => (
                                    <Link href={`/quests/${q.id}`} key={q.id} className={styles.questItem}>
                                        <div className={styles.questInfo}>
                                            <span className={styles.questTitle}>{q.title}</span>
                                            <span className={styles.questXP}>+{q.xpReward} XP</span>
                                        </div>
                                        <div className={styles.questProgress}>
                                            <div className={styles.questFill} style={{ width: `${q.progress}%` }} />
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.empty}>
                                <Icon icon="mdi:map-marker-question" width={24} />
                                <p>No active quests</p>
                                <Link href="/quests" className={styles.wAction}>
                                    <Icon icon="mdi:plus" width={14} /> New Quest
                                </Link>
                            </div>
                        )}
                    </div>
                );
            case 'notes':
                return (
                    <div className={styles.widget} {...getItemProps(idx)} key={key}>
                        <div className={styles.wHead}>
                            <Icon icon="mdi:notebook-edit-outline" width={16} style={{ color: '#FF9500' }} />
                            <span>Notes</span>
                            <Link href="/notes" className={styles.viewAll}>All</Link>
                        </div>
                        {recentNotes.length > 0 ? (
                            <div className={styles.noteList}>
                                {recentNotes.map(n => (
                                    <Link href={`/notes/${n.id}`} key={n.id} className={styles.noteItem}>
                                        <div className={styles.noteDot} style={{ background: n.color }} />
                                        <span>{n.title}</span>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className={styles.empty}>
                                <Icon icon="mdi:note-plus-outline" width={20} />
                                <p>No notes yet</p>
                            </div>
                        )}
                    </div>
                );
            case 'quickActions':
                return (
                    <div className={styles.widget} {...getItemProps(idx)} key={key}>
                        <div className={styles.wHead}>
                            <Icon icon="mdi:lightning-bolt" width={16} style={{ color: '#FF9500' }} />
                            <span>Quick Actions</span>
                        </div>
                        <div className={styles.actionGrid}>
                            <Link href="/notes" className={styles.actionBtn}>
                                <Icon icon="mdi:note-plus-outline" width={18} /><span>Note</span>
                            </Link>
                            <Link href="/quests" className={styles.actionBtn}>
                                <Icon icon="mdi:plus-circle-outline" width={18} /><span>Quest</span>
                            </Link>
                            <Link href="/study-room" className={styles.actionBtn}>
                                <Icon icon="mdi:timer-play" width={18} /><span>Focus</span>
                            </Link>
                            <Link href="/schedule" className={styles.actionBtn}>
                                <Icon icon="mdi:calendar-plus" width={18} /><span>Event</span>
                            </Link>
                        </div>
                    </div>
                );
            case 'weeklyProgress':
                return (
                    <div className={`${styles.widget} ${styles.widgetWide}`} {...getItemProps(idx)} key={key}>
                        <div className={styles.wHead}>
                            <Icon icon="mdi:chart-bar" width={16} style={{ color: 'var(--color-primary)' }} />
                            <span>Weekly Progress</span>
                        </div>
                        <div className={styles.chart}>
                            {weekDays.map((day, i) => (
                                <div key={day} className={styles.chartCol}>
                                    <div className={styles.chartBarWrap}>
                                        <div className={styles.chartBar} style={{
                                            height: `${Math.min(100, (weekData[i] / 90) * 100)}%`,
                                            background: i === 6 ? 'var(--color-primary)' : 'var(--color-primary-light)',
                                            opacity: i === 6 ? 1 : 0.5,
                                        }} />
                                    </div>
                                    <span className={styles.chartLabel}>{day}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className={styles.dashboard} ref={containerRef}>
            <div className={styles.greeting}>
                <div>
                    <h2 className={styles.greetText}>
                        Welcome back, <span className={styles.nameHighlight}>{profile.name}</span>
                    </h2>
                    <p className={styles.greetSub}>{getLevelTitle(profile.level)} · Level {profile.level}</p>
                </div>
                <div className={styles.greetRight}>
                    <div className={styles.dateBox}>
                        <Icon icon="mdi:calendar-today" width={14} />
                        {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                    </div>
                    <button className={styles.customizeBtn} onClick={() => setShowCustomize(!showCustomize)}>
                        <Icon icon="mdi:tune-variant" width={16} />
                    </button>
                </div>
            </div>

            {showCustomize && (
                <div className={styles.customizePanel}>
                    <p className={styles.customizeTitle}>Customize Widgets</p>
                    <div className={styles.customizeGrid}>
                        {ALL_WIDGETS.map(w => (
                            <button key={w.key} className={`${styles.customizeItem} ${widgets.includes(w.key) ? styles.customizeActive : ''}`}
                                onClick={() => toggleWidget(w.key)}>
                                <Icon icon={w.icon} width={16} />
                                <span>{w.label}</span>
                                {widgets.includes(w.key) && <Icon icon="mdi:check" width={14} className={styles.checkIcon} />}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className={styles.widgetGrid}>
                {widgets.map((key, idx) => renderWidget(key, idx))}
            </div>
        </div>
    );
}
