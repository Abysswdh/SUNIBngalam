'use client';

import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import styles from './page.module.css';

type Section = 'quests' | 'xp' | 'energy' | 'streaks' | 'guilds' | 'raids' | 'duels';

const SECTIONS: { id: Section; icon: string; title: string; color: string }[] = [
    { id: 'quests', icon: 'mdi:sword-cross', title: 'Quests', color: '#3B82F6' },
    { id: 'xp', icon: 'mdi:star-four-points', title: 'XP & Levels', color: '#F59E0B' },
    { id: 'energy', icon: 'mdi:battery-high', title: 'Energy', color: '#F43F5E' },
    { id: 'streaks', icon: 'mdi:fire', title: 'Streaks', color: '#EF4444' },
    { id: 'guilds', icon: 'mdi:account-group', title: 'Guilds', color: '#10B981' },
    { id: 'raids', icon: 'mdi:shield-sword', title: 'Raids', color: '#8B5CF6' },
    { id: 'duels', icon: 'mdi:sword', title: 'Duels', color: '#06B6D4' },
];

export default function GuidePage() {
    const [active, setActive] = useState<Section>('quests');

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h2 className={styles.title}>
                    <Icon icon="mdi:book-open-page-variant" width={24} />
                    How Studium Works
                </h2>
                <p className={styles.subtitle}>Learn the game mechanics and level up your productivity</p>
            </div>

            <div className={styles.layout}>
                <nav className={styles.sideNav}>
                    {SECTIONS.map(s => (
                        <button
                            key={s.id}
                            className={`${styles.navItem} ${active === s.id ? styles.navActive : ''}`}
                            onClick={() => setActive(s.id)}
                            style={active === s.id ? { borderColor: s.color, color: s.color } : {}}
                        >
                            <Icon icon={s.icon} width={18} style={active === s.id ? { color: s.color } : {}} />
                            <span>{s.title}</span>
                        </button>
                    ))}
                </nav>

                <div className={styles.content}>
                    {active === 'quests' && (
                        <div className={styles.section}>
                            <div className={styles.sectionIcon} style={{ background: 'rgba(59,130,246,0.1)', color: '#3B82F6' }}>
                                <Icon icon="mdi:sword-cross" width={28} />
                            </div>
                            <h3>Quests</h3>
                            <p className={styles.desc}>Quests are your tasks, assignments, and study goals. Every real-life task can be turned into a quest.</p>
                            <div className={styles.steps}>
                                <div className={styles.step}>
                                    <span className={styles.stepNum}>1</span>
                                    <div>
                                        <strong>Create a Quest</strong>
                                        <p>Go to the Quest Board, tap &quot;New Quest&quot;, give it a title, set difficulty, and add subtasks.</p>
                                    </div>
                                </div>
                                <div className={styles.step}>
                                    <span className={styles.stepNum}>2</span>
                                    <div>
                                        <strong>Work on Subtasks</strong>
                                        <p>Check off subtasks as you complete them. Your quest progress bar fills up automatically.</p>
                                    </div>
                                </div>
                                <div className={styles.step}>
                                    <span className={styles.stepNum}>3</span>
                                    <div>
                                        <strong>Earn XP</strong>
                                        <p>When all subtasks are done, the quest is complete and you earn XP based on difficulty: Easy (25 XP), Medium (50), Hard (100), Epic (200).</p>
                                    </div>
                                </div>
                                <div className={styles.step}>
                                    <span className={styles.stepNum}>4</span>
                                    <div>
                                        <strong>Drag to Organize</strong>
                                        <p>Drag quest cards between &quot;Active&quot;, &quot;In Progress&quot;, and &quot;Completed&quot; lanes to organize your work.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {active === 'xp' && (
                        <div className={styles.section}>
                            <div className={styles.sectionIcon} style={{ background: 'rgba(245,158,11,0.1)', color: '#F59E0B' }}>
                                <Icon icon="mdi:star-four-points" width={28} />
                            </div>
                            <h3>XP & Leveling</h3>
                            <p className={styles.desc}>XP (Experience Points) is earned by completing quests, study sessions, creating notes, and other actions.</p>
                            <div className={styles.infoGrid}>
                                <div className={styles.infoCard}>
                                    <Icon icon="mdi:sword-cross" width={20} style={{ color: '#3B82F6' }} />
                                    <strong>Complete Quests</strong>
                                    <span>25 – 200 XP</span>
                                </div>
                                <div className={styles.infoCard}>
                                    <Icon icon="mdi:timer" width={20} style={{ color: '#10B981' }} />
                                    <strong>Study Sessions</strong>
                                    <span>10 XP per 5 min</span>
                                </div>
                                <div className={styles.infoCard}>
                                    <Icon icon="mdi:notebook-edit" width={20} style={{ color: '#F59E0B' }} />
                                    <strong>Create Notes</strong>
                                    <span>10 XP each</span>
                                </div>
                                <div className={styles.infoCard}>
                                    <Icon icon="mdi:calendar-plus" width={20} style={{ color: '#06B6D4' }} />
                                    <strong>Schedule Events</strong>
                                    <span>5 XP each</span>
                                </div>
                            </div>
                            <p className={styles.desc}>Each level requires more XP than the last. As you level up, you unlock new titles like &quot;Dedicated Scholar&quot; and &quot;Grand Master&quot;.</p>
                        </div>
                    )}

                    {active === 'energy' && (
                        <div className={styles.section}>
                            <div className={styles.sectionIcon} style={{ background: 'rgba(244,63,94,0.1)', color: '#F43F5E' }}>
                                <Icon icon="mdi:battery-high" width={28} />
                            </div>
                            <h3>Energy System</h3>
                            <p className={styles.desc}>Energy represents your focus capacity. It&apos;s consumed during study sessions and regenerates over time.</p>
                            <div className={styles.steps}>
                                <div className={styles.step}>
                                    <span className={styles.stepNum} style={{ background: '#F43F5E' }}>⚡</span>
                                    <div>
                                        <strong>Max Energy: 100</strong>
                                        <p>You start with 100 energy. Study sessions consume 3 energy per 5 minutes.</p>
                                    </div>
                                </div>
                                <div className={styles.step}>
                                    <span className={styles.stepNum} style={{ background: '#10B981' }}>🔄</span>
                                    <div>
                                        <strong>Regeneration</strong>
                                        <p>Energy recovers 5 points every 10 minutes automatically. Take breaks to recharge!</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {active === 'streaks' && (
                        <div className={styles.section}>
                            <div className={styles.sectionIcon} style={{ background: 'rgba(239,68,68,0.1)', color: '#EF4444' }}>
                                <Icon icon="mdi:fire" width={28} />
                            </div>
                            <h3>Daily Streaks</h3>
                            <p className={styles.desc}>Use Studium every day to build your streak. Longer streaks unlock achievements and show your dedication.</p>
                            <div className={styles.infoGrid}>
                                <div className={styles.infoCard}>
                                    <span style={{ fontSize: '1.5rem' }}>🔥</span>
                                    <strong>3-Day Streak</strong>
                                    <span>&quot;Consistent&quot; badge + 30 XP</span>
                                </div>
                                <div className={styles.infoCard}>
                                    <span style={{ fontSize: '1.5rem' }}>🔥🔥</span>
                                    <strong>7-Day Streak</strong>
                                    <span>&quot;On Fire&quot; badge + 75 XP</span>
                                </div>
                                <div className={styles.infoCard}>
                                    <span style={{ fontSize: '1.5rem' }}>🔥🔥🔥</span>
                                    <strong>30-Day Streak</strong>
                                    <span>&quot;Unstoppable&quot; badge + 300 XP</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {active === 'guilds' && (
                        <div className={styles.section}>
                            <div className={styles.sectionIcon} style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981' }}>
                                <Icon icon="mdi:account-group" width={28} />
                            </div>
                            <h3>Guilds (Study Groups)</h3>
                            <p className={styles.desc}>A Guild is your study group — a team of students who collaborate, compete, and motivate each other.</p>
                            <div className={styles.steps}>
                                <div className={styles.step}>
                                    <span className={styles.stepNum} style={{ background: '#10B981' }}>👥</span>
                                    <div>
                                        <strong>Join or Create a Guild</strong>
                                        <p>Team up with friends or classmates. Share goals and track each other&apos;s progress.</p>
                                    </div>
                                </div>
                                <div className={styles.step}>
                                    <span className={styles.stepNum} style={{ background: '#10B981' }}>🎯</span>
                                    <div>
                                        <strong>Focus Room</strong>
                                        <p>Join shared Pomodoro sessions with your guild. See everyone&apos;s timer in real time. Stay until the end for a 1.5× XP bonus!</p>
                                    </div>
                                </div>
                                <div className={styles.step}>
                                    <span className={styles.stepNum} style={{ background: '#10B981' }}>📚</span>
                                    <div>
                                        <strong>Share Resources</strong>
                                        <p>Upload notes and study materials for your guild. Earn contribution points and help your team.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {active === 'raids' && (
                        <div className={styles.section}>
                            <div className={styles.sectionIcon} style={{ background: 'rgba(139,92,246,0.1)', color: '#8B5CF6' }}>
                                <Icon icon="mdi:shield-sword" width={28} />
                            </div>
                            <h3>Raids (Team Challenges)</h3>
                            <p className={styles.desc}>A Raid is a cooperative productivity challenge where your entire guild works together toward a shared goal.</p>
                            <div className={styles.exampleBox}>
                                <h4>How Raids Work</h4>
                                <div className={styles.steps}>
                                    <div className={styles.step}>
                                        <span className={styles.stepNum} style={{ background: '#8B5CF6' }}>1</span>
                                        <div>
                                            <strong>A Challenge Appears</strong>
                                            <p>Example: &quot;Finish 50 pages of study collectively&quot; or &quot;Complete 10 Pomodoro sessions as a team.&quot;</p>
                                        </div>
                                    </div>
                                    <div className={styles.step}>
                                        <span className={styles.stepNum} style={{ background: '#8B5CF6' }}>2</span>
                                        <div>
                                            <strong>Guild Members Contribute</strong>
                                            <p>Each member&apos;s study time and completed tasks count toward the raid goal. The progress bar fills as everyone contributes.</p>
                                        </div>
                                    </div>
                                    <div className={styles.step}>
                                        <span className={styles.stepNum} style={{ background: '#8B5CF6' }}>3</span>
                                        <div>
                                            <strong>Defeat the Boss</strong>
                                            <p>When the goal is reached, the raid boss is defeated! Your guild earns bonus XP, rewards, and leaderboard ranking.</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {active === 'duels' && (
                        <div className={styles.section}>
                            <div className={styles.sectionIcon} style={{ background: 'rgba(6,182,212,0.1)', color: '#06B6D4' }}>
                                <Icon icon="mdi:sword" width={28} />
                            </div>
                            <h3>Knowledge Duels</h3>
                            <p className={styles.desc}>Challenge another student to a 1v1 quiz battle. Answer questions faster and more accurately to win XP!</p>
                            <div className={styles.infoGrid}>
                                <div className={styles.infoCard}>
                                    <Icon icon="mdi:help-circle" width={20} style={{ color: '#06B6D4' }} />
                                    <strong>5 Questions</strong>
                                    <span>Quick quiz rounds</span>
                                </div>
                                <div className={styles.infoCard}>
                                    <Icon icon="mdi:timer" width={20} style={{ color: '#F59E0B' }} />
                                    <strong>15s Timer</strong>
                                    <span>Speed matters</span>
                                </div>
                                <div className={styles.infoCard}>
                                    <Icon icon="mdi:trophy" width={20} style={{ color: '#10B981' }} />
                                    <strong>Win: 50 XP</strong>
                                    <span>Lose: 15 XP</span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
