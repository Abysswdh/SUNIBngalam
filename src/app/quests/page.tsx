'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { getQuests, createQuest, deleteQuest, updateQuestStatus, type Quest } from '@/lib/store';
import { getDifficultyColor } from '@/lib/gamification';
import { playSFX } from '@/lib/audioManager';
import styles from './page.module.css';

type Lane = 'active' | 'in-progress' | 'completed';

export default function QuestsPage() {
    const [quests, setQuests] = useState<Quest[]>([]);
    const [showCreate, setShowCreate] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newDiff, setNewDiff] = useState<Quest['difficulty']>('medium');
    const [newCat, setNewCat] = useState<Quest['category']>('main');
    const [newSubtasks, setNewSubtasks] = useState('');
    const [mounted, setMounted] = useState(false);
    const [draggedQuest, setDraggedQuest] = useState<string | null>(null);
    const [dragOverLane, setDragOverLane] = useState<Lane | null>(null);
    const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
    const [touchDragId, setTouchDragId] = useState<string | null>(null);
    const touchStartRef = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
        setQuests(getQuests());
        setMounted(true);
    }, []);

    const activeQuests = quests.filter(q => q.status === 'active');
    const inProgressQuests = quests.filter(q => q.status === 'in-progress');
    const completedQuests = quests.filter(q => q.status === 'completed');

    const handleCreate = () => {
        if (!newTitle.trim()) return;
        const subtasks = newSubtasks.split('\n').map(s => s.trim()).filter(Boolean);
        createQuest(newTitle, newDesc, newDiff, newCat, subtasks.length > 0 ? subtasks : ['Complete task']);
        setQuests(getQuests());
        setShowCreate(false);
        setNewTitle('');
        setNewDesc('');
        setNewSubtasks('');
        playSFX('success');
    };

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();
        deleteQuest(id);
        setQuests(getQuests());
        playSFX('click');
    };

    // ── Drag & Drop (Desktop) ──
    const handleDragStart = (e: React.DragEvent, questId: string) => {
        setDraggedQuest(questId);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', questId);
        playSFX('cardDrag');
    };

    const handleDragOver = (e: React.DragEvent, lane: Lane) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDragOverLane(lane);
    };

    const handleDragLeave = () => {
        setDragOverLane(null);
    };

    const handleDrop = useCallback((e: React.DragEvent, lane: Lane) => {
        e.preventDefault();
        const questId = e.dataTransfer.getData('text/plain');
        if (questId) {
            updateQuestStatus(questId, lane);
            setQuests(getQuests());
            playSFX('cardDrop');
        }
        setDraggedQuest(null);
        setDragOverLane(null);
    }, []);

    const handleDragEnd = () => {
        setDraggedQuest(null);
        setDragOverLane(null);
    };

    // ── Touch Drag (Mobile) ──
    const handleTouchStart = (questId: string, e: React.TouchEvent) => {
        const touch = e.touches[0];
        touchStartRef.current = { x: touch.clientX, y: touch.clientY };
        const timer = setTimeout(() => {
            setTouchDragId(questId);
            playSFX('cardDrag');
        }, 400);
        setLongPressTimer(timer);
    };

    const handleTouchMove = (e: React.TouchEvent) => {
        if (!touchDragId) {
            // Cancel long press if moved too much
            if (longPressTimer && touchStartRef.current) {
                const touch = e.touches[0];
                const dx = Math.abs(touch.clientX - touchStartRef.current.x);
                const dy = Math.abs(touch.clientY - touchStartRef.current.y);
                if (dx > 10 || dy > 10) {
                    clearTimeout(longPressTimer);
                    setLongPressTimer(null);
                }
            }
            return;
        }
        e.preventDefault();
    };

    const handleTouchEnd = (lane: Lane) => {
        if (longPressTimer) {
            clearTimeout(longPressTimer);
            setLongPressTimer(null);
        }
        if (touchDragId) {
            updateQuestStatus(touchDragId, lane);
            setQuests(getQuests());
            playSFX('cardDrop');
            setTouchDragId(null);
        }
    };

    if (!mounted) return null;

    const lanes: { id: Lane; label: string; icon: string; color: string; quests: Quest[] }[] = [
        { id: 'active', label: 'Active', icon: 'mdi:sword-cross', color: 'var(--color-primary)', quests: activeQuests },
        { id: 'in-progress', label: 'In Progress', icon: 'mdi:progress-clock', color: 'var(--color-xp)', quests: inProgressQuests },
        { id: 'completed', label: 'Completed', icon: 'mdi:check-circle', color: 'var(--color-success)', quests: completedQuests },
    ];

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Quest Board</h2>
                    <p className={styles.subtitle}>
                        {activeQuests.length + inProgressQuests.length} active · {completedQuests.length} completed
                    </p>
                </div>
                <button className={styles.createBtn} onClick={() => { setShowCreate(true); playSFX('click'); }}>
                    <Icon icon="mdi:plus" width={20} />
                    New Quest
                </button>
            </div>

            {/* Drag hint */}
            <div className={styles.dragHint}>
                <Icon icon="mdi:gesture-swipe-horizontal" width={16} />
                <span>Hold and drag quest cards between lanes to change their status</span>
            </div>

            {/* Create Modal */}
            {showCreate && (
                <div className={styles.modalOverlay} onClick={() => setShowCreate(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <Icon icon="mdi:sword-cross" width={24} />
                            <h3>Create New Quest</h3>
                            <button className={styles.closeBtn} onClick={() => setShowCreate(false)}>
                                <Icon icon="mdi:close" width={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <label className={styles.label}>Quest Title</label>
                            <input className={styles.input} value={newTitle} onChange={e => setNewTitle(e.target.value)}
                                placeholder="e.g. Complete Math Chapter 5" autoFocus />

                            <label className={styles.label}>Description</label>
                            <input className={styles.input} value={newDesc} onChange={e => setNewDesc(e.target.value)}
                                placeholder="What is this quest about?" />

                            <div className={styles.row}>
                                <div>
                                    <label className={styles.label}>Difficulty</label>
                                    <div className={styles.diffGrid}>
                                        {(['easy', 'medium', 'hard', 'epic'] as const).map(d => (
                                            <button key={d} className={`${styles.diffBtn} ${newDiff === d ? styles.diffActive : ''}`}
                                                style={newDiff === d ? { background: getDifficultyColor(d), color: 'white', borderColor: getDifficultyColor(d) } : {}}
                                                onClick={() => setNewDiff(d)}>
                                                {d.charAt(0).toUpperCase() + d.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <label className={styles.label}>Type</label>
                                    <div className={styles.diffGrid}>
                                        <button className={`${styles.diffBtn} ${newCat === 'main' ? styles.diffActive : ''}`}
                                            style={newCat === 'main' ? { background: 'var(--color-primary)', color: 'white', borderColor: 'var(--color-primary)' } : {}}
                                            onClick={() => setNewCat('main')}>
                                            <Icon icon="mdi:star" width={14} /> Main
                                        </button>
                                        <button className={`${styles.diffBtn} ${newCat === 'side' ? styles.diffActive : ''}`}
                                            style={newCat === 'side' ? { background: 'var(--color-success)', color: 'white', borderColor: 'var(--color-success)' } : {}}
                                            onClick={() => setNewCat('side')}>
                                            <Icon icon="mdi:compass" width={14} /> Side
                                        </button>
                                    </div>
                                </div>
                            </div>

                            <label className={styles.label}>Sub-tasks (one per line)</label>
                            <textarea className={styles.textarea} value={newSubtasks} onChange={e => setNewSubtasks(e.target.value)}
                                placeholder={"Read pages 1-20\nSolve practice problems\nReview notes"} rows={4} />

                            <button className={styles.submitBtn} onClick={handleCreate} disabled={!newTitle.trim()}>
                                <Icon icon="mdi:sword" width={18} />
                                Accept Quest
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Quest Lanes (Kanban) */}
            <div className={styles.columns}>
                {lanes.map(lane => (
                    <div
                        key={lane.id}
                        className={`${styles.column} ${dragOverLane === lane.id ? styles.columnDragOver : ''}`}
                        onDragOver={e => handleDragOver(e, lane.id)}
                        onDragLeave={handleDragLeave}
                        onDrop={e => handleDrop(e, lane.id)}
                        onTouchEnd={() => handleTouchEnd(lane.id)}
                    >
                        <div className={styles.colHeader}>
                            <Icon icon={lane.icon} width={18} style={{ color: lane.color }} />
                            <h3>{lane.label}</h3>
                            <span className={styles.badge}>{lane.quests.length}</span>
                        </div>
                        <div className={styles.questList}>
                            {lane.quests.map(q => (
                                <div
                                    key={q.id}
                                    className={`${styles.questCard} ${lane.id === 'completed' ? styles.completedCard : ''} ${draggedQuest === q.id ? styles.dragging : ''} ${touchDragId === q.id ? styles.touchDragging : ''}`}
                                    draggable
                                    onDragStart={e => handleDragStart(e, q.id)}
                                    onDragEnd={handleDragEnd}
                                    onTouchStart={e => handleTouchStart(q.id, e)}
                                    onTouchMove={handleTouchMove}
                                >
                                    <div className={styles.questTop}>
                                        <span className={styles.diffBadge} style={{ background: getDifficultyColor(q.difficulty) }}>
                                            {q.difficulty}
                                        </span>
                                        <span className={styles.xpBadge}>+{q.xpReward} XP</span>
                                        {lane.id !== 'completed' && (
                                            <button className={styles.cardDelete} onClick={(e) => handleDelete(e as unknown as React.MouseEvent, q.id)}>
                                                <Icon icon="mdi:close" width={14} />
                                            </button>
                                        )}
                                    </div>
                                    {lane.id === 'completed' ? (
                                        <h4 className={styles.questTitle} style={{ textDecoration: 'line-through', opacity: 0.6 }}>{q.title}</h4>
                                    ) : (
                                        <Link href={`/quests/${q.id}`} className={styles.questLink}>
                                            <h4 className={styles.questTitle}>{q.title}</h4>
                                        </Link>
                                    )}
                                    {q.description && lane.id !== 'completed' && <p className={styles.questDesc}>{q.description}</p>}
                                    {lane.id !== 'completed' && (
                                        <>
                                            <div className={styles.questProgressWrap}>
                                                <div className={styles.questProgressBar}>
                                                    <div className={styles.questProgressFill} style={{ width: `${q.progress}%` }} />
                                                </div>
                                                <span className={styles.questProgressText}>{q.progress}%</span>
                                            </div>
                                            <div className={styles.questMeta}>
                                                <Icon icon="mdi:checkbox-marked-outline" width={14} />
                                                {q.subtasks.filter(s => s.completed).length}/{q.subtasks.length} tasks
                                            </div>
                                        </>
                                    )}
                                    {lane.id === 'completed' && (
                                        <div className={styles.questMeta}>
                                            <Icon icon="mdi:check" width={14} style={{ color: 'var(--color-success)' }} />
                                            <span style={{ color: 'var(--color-success)' }}>+{q.xpReward} XP earned</span>
                                        </div>
                                    )}
                                    {/* Drag indicator */}
                                    <div className={styles.dragHandle}>
                                        <Icon icon="mdi:drag-horizontal-variant" width={16} />
                                    </div>
                                </div>
                            ))}
                            {lane.quests.length === 0 && (
                                <div className={styles.emptyCol}>
                                    <Icon icon={lane.id === 'completed' ? 'mdi:trophy-outline' : 'mdi:gesture-swipe-horizontal'} width={28} />
                                    <p>{lane.id === 'completed' ? 'Complete quests to see them here!' : lane.id === 'in-progress' ? 'Drag quests here when working on them' : 'No quests yet'}</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
