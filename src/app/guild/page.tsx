'use client';

import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { playSFX } from '@/lib/audioManager';
import styles from './page.module.css';

type Tab = 'focus' | 'raids' | 'resources';

const MOCK_ROOMS = [
    { id: '1', name: 'Math Study Group', host: 'StudyNinja', members: 3, max: 5, timer: 25, active: true },
    { id: '2', name: 'Essay Writing Session', host: 'BookWorm42', members: 2, max: 4, timer: 50, active: true },
    { id: '3', name: 'Physics Review', host: 'BrainWave', members: 5, max: 5, timer: 25, active: false },
];

const MOCK_FOCUS_MEMBERS = [
    { name: 'StudyNinja', progress: 72, timer: '18:32' },
    { name: 'FocusMaster', progress: 45, timer: '11:15' },
    { name: 'QuestKing', progress: 88, timer: '22:00' },
];

const MOCK_RAIDS = [
    {
        id: '1', title: 'Complete 50 Pages of Study',
        description: 'Your guild works together to read and study 50 pages collectively. Each member contributes their study pages.',
        totalGoal: 50, currentProgress: 32,
        members: ['StudyNinja', 'FocusMaster', 'QuestKing'],
        reward: 500, deadline: '3 days left',
    },
    {
        id: '2', title: 'Team Pomodoro Marathon',
        description: 'Complete 20 Pomodoro sessions as a team. Each member\'s completed Pomodoro counts toward the goal.',
        totalGoal: 20, currentProgress: 14,
        members: ['BookWorm42', 'BrainWave'],
        reward: 300, deadline: '5 days left',
    },
];

const MOCK_TIPS = [
    { author: 'StudyNinja', level: 32, content: 'Use Pomodoro for heavy math — 25 min focus, 5 min break. Your brain needs rest!', likes: 24 },
    { author: 'FocusMaster', level: 29, content: 'Write down 3 goals before each session. It keeps you accountable.', likes: 18 },
    { author: 'QuestKing', level: 28, content: 'Break huge assignments into subtasks. Each subtask = a quest = XP!', likes: 31 },
];

const MOCK_RESOURCES = [
    { id: '1', title: 'Linear Algebra Cheat Sheet', author: 'MathWiz', points: 45, downloads: 120, category: 'Mathematics' },
    { id: '2', title: 'Essay Structure Guide', author: 'WordSmith', points: 38, downloads: 89, category: 'Writing' },
    { id: '3', title: 'Physics Formulas Compilation', author: 'PhysicsNerd', points: 52, downloads: 156, category: 'Physics' },
    { id: '4', title: 'Study Schedule Template', author: 'PlanMaster', points: 30, downloads: 67, category: 'Productivity' },
];

export default function GuildPage() {
    const [tab, setTab] = useState<Tab>('focus');

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Guild Center</h2>
                    <p className={styles.subtitle}>Your study group hub — collaborate, compete, and grow together</p>
                </div>
            </div>

            {/* Info Banner */}
            <div className={styles.infoBanner}>
                <Icon icon="mdi:information-outline" width={18} />
                <span>A <strong>Guild</strong> is your study group — a team of students who share goals, study together in real-time, and tackle challenges as a team.</span>
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
                <button className={`${styles.tab} ${tab === 'focus' ? styles.tabActive : ''}`}
                    onClick={() => { setTab('focus'); playSFX('click'); }}>
                    <Icon icon="mdi:timer-outline" width={16} /> Focus Room
                </button>
                <button className={`${styles.tab} ${tab === 'raids' ? styles.tabActive : ''}`}
                    onClick={() => { setTab('raids'); playSFX('click'); }}>
                    <Icon icon="mdi:shield-sword" width={16} /> Raids & Tips
                </button>
                <button className={`${styles.tab} ${tab === 'resources' ? styles.tabActive : ''}`}
                    onClick={() => { setTab('resources'); playSFX('click'); }}>
                    <Icon icon="mdi:folder-open" width={16} /> Shared Resources
                </button>
            </div>

            {/* Focus Room */}
            {tab === 'focus' && (
                <div className={styles.content}>
                    <div className={styles.comboAura}>
                        <Icon icon="mdi:star-four-points" width={18} />
                        <span><strong>Group Bonus</strong> — Stay until the session ends and everyone earns <strong>1.5× XP</strong>!</span>
                    </div>

                    <h3 className={styles.sectionTitle}>Active Study Sessions</h3>
                    <p className={styles.sectionSub}>Join a room to study with guild members. Everyone can see each other&apos;s timer and progress in real time.</p>

                    <div className={styles.roomGrid}>
                        {MOCK_ROOMS.map(room => (
                            <div key={room.id} className={styles.roomCard}>
                                <div className={styles.roomTop}>
                                    <span className={`${styles.roomStatus} ${room.active ? styles.roomLive : ''}`}>
                                        {room.active ? '● Live' : 'Full'}
                                    </span>
                                    <span className={styles.roomTimer}>
                                        <Icon icon="mdi:timer" width={14} /> {room.timer}m
                                    </span>
                                </div>
                                <h4 className={styles.roomName}>{room.name}</h4>
                                <p className={styles.roomHost}>Hosted by {room.host}</p>

                                {/* Member Progress Preview */}
                                {room.active && room.id === '1' && (
                                    <div className={styles.memberList}>
                                        {MOCK_FOCUS_MEMBERS.map(m => (
                                            <div key={m.name} className={styles.memberItem}>
                                                <Icon icon="mdi:account-circle" width={18} />
                                                <span className={styles.memberName}>{m.name}</span>
                                                <div className={styles.memberProgress}>
                                                    <div className={styles.memberFill} style={{ width: `${m.progress}%` }} />
                                                </div>
                                                <span className={styles.memberTimer}>{m.timer}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className={styles.roomFooter}>
                                    <div className={styles.roomMembers}>
                                        <Icon icon="mdi:account-group" width={14} />
                                        {room.members}/{room.max}
                                    </div>
                                    <button className={styles.joinBtn} disabled={!room.active}
                                        onClick={() => playSFX('success')}>
                                        {room.active ? 'Join Session' : 'Full'}
                                    </button>
                                </div>
                            </div>
                        ))}
                        <button className={styles.createRoomBtn}>
                            <Icon icon="mdi:plus" width={24} />
                            <span>Create Session</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Raids & Tips */}
            {tab === 'raids' && (
                <div className={styles.content}>
                    {/* Raid Explanation */}
                    <div className={styles.raidExplainer}>
                        <Icon icon="mdi:shield-sword" width={20} />
                        <div>
                            <strong>What is a Raid?</strong>
                            <p>A raid is a <strong>cooperative productivity challenge</strong> where guild members contribute progress toward completing a large shared goal. Complete the goal to earn bonus XP and rewards!</p>
                        </div>
                    </div>

                    <h3 className={styles.sectionTitle}>
                        <Icon icon="mdi:target" width={18} /> Active Raid Challenges
                    </h3>
                    <div className={styles.raidGrid}>
                        {MOCK_RAIDS.map(raid => {
                            const percent = Math.round((raid.currentProgress / raid.totalGoal) * 100);
                            return (
                                <div key={raid.id} className={styles.raidCard}>
                                    <div className={styles.raidHeader}>
                                        <h4>{raid.title}</h4>
                                        <span className={styles.raidReward}>+{raid.reward} XP</span>
                                    </div>
                                    <p className={styles.raidDesc}>{raid.description}</p>

                                    <div className={styles.raidProgress}>
                                        <div className={styles.raidProgressBar}>
                                            <div className={styles.raidProgressFill} style={{ width: `${percent}%` }} />
                                        </div>
                                        <div className={styles.raidProgressInfo}>
                                            <span>{raid.currentProgress}/{raid.totalGoal} completed</span>
                                            <span className={styles.raidPercent}>{percent}%</span>
                                        </div>
                                    </div>

                                    <div className={styles.raidMeta}>
                                        <div className={styles.raidMembers}>
                                            <Icon icon="mdi:account-group" width={14} />
                                            {raid.members.length} members contributing
                                        </div>
                                        <span className={styles.raidDeadline}>
                                            <Icon icon="mdi:clock-outline" width={14} /> {raid.deadline}
                                        </span>
                                    </div>
                                    <button className={styles.joinRaidBtn} onClick={() => playSFX('success')}>
                                        <Icon icon="mdi:sword" width={16} /> Join this Raid
                                    </button>
                                </div>
                            );
                        })}
                    </div>

                    <h3 className={styles.sectionTitle}>
                        <Icon icon="mdi:lightbulb-outline" width={18} /> Study Tips from Members
                    </h3>
                    <div className={styles.tipList}>
                        {MOCK_TIPS.map((tip, i) => (
                            <div key={i} className={styles.tipCard}>
                                <div className={styles.tipAuthor}>
                                    <Icon icon="mdi:account-circle" width={20} />
                                    <span>{tip.author}</span>
                                    <span className={styles.tipLevel}>Lv.{tip.level}</span>
                                </div>
                                <p className={styles.tipContent}>{tip.content}</p>
                                <div className={styles.tipActions}>
                                    <button className={styles.likeBtn} onClick={() => playSFX('click')}>
                                        <Icon icon="mdi:heart-outline" width={14} /> {tip.likes}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Shared Resources */}
            {tab === 'resources' && (
                <div className={styles.content}>
                    <div className={styles.resourcesIntro}>
                        <Icon icon="mdi:folder-open" width={20} />
                        <div>
                            <strong>Shared Resources</strong> — A collaborative library of notes and study materials.
                            Contribute to earn points and help your guild members.
                        </div>
                    </div>

                    <div className={styles.resourceGrid}>
                        {MOCK_RESOURCES.map(item => (
                            <div key={item.id} className={styles.resourceCard}>
                                <div className={styles.resourceCategory}>{item.category}</div>
                                <h4 className={styles.resourceTitle}>{item.title}</h4>
                                <p className={styles.resourceAuthor}>by {item.author}</p>
                                <div className={styles.resourceMeta}>
                                    <span><Icon icon="mdi:star" width={12} /> {item.points} pts</span>
                                    <span><Icon icon="mdi:download" width={12} /> {item.downloads}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    <button className={styles.contributeBtn} onClick={() => playSFX('click')}>
                        <Icon icon="mdi:plus" width={16} /> Share a Resource
                    </button>
                </div>
            )}
        </div>
    );
}
