'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { useRouter, useParams } from 'next/navigation';
import { getQuest, toggleSubtask, deleteQuest, type Quest } from '@/lib/store';
import { getDifficultyColor } from '@/lib/gamification';
import styles from './page.module.css';

export default function QuestDetailPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;
    const [quest, setQuest] = useState<Quest | null>(null);
    const [celebration, setCelebration] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const q = getQuest(id);
        if (q) setQuest(q);
        else router.replace('/quests');
        setMounted(true);
    }, [id, router]);

    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') router.push('/quests');
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [router]);

    const handleToggle = (subtaskId: string) => {
        const updated = toggleSubtask(id, subtaskId);
        setQuest({ ...updated });
        if (updated.status === 'completed') {
            setCelebration(true);
            setTimeout(() => setCelebration(false), 3000);
        }
    };

    const handleDelete = () => {
        deleteQuest(id);
        router.push('/quests');
    };

    if (!mounted || !quest) return null;

    const completedCount = quest.subtasks.filter(s => s.completed).length;

    return (
        <div className={styles.page}>
            {celebration && (
                <div className={styles.celebration}>
                    <div className={styles.celebContent}>
                        <Icon icon="mdi:trophy" width={48} />
                        <h2>Quest Complete!</h2>
                        <p>+{quest.xpReward} XP earned</p>
                    </div>
                </div>
            )}

            <button className={styles.backBtn} onClick={() => router.push('/quests')}>
                <Icon icon="mdi:arrow-left" width={20} />
                Quest Board
            </button>

            <div className={styles.questHeader}>
                <div className={styles.questMeta}>
                    <span className={styles.diffBadge} style={{ background: getDifficultyColor(quest.difficulty) }}>
                        {quest.difficulty}
                    </span>
                    <span className={styles.catBadge}>
                        <Icon icon={quest.category === 'main' ? 'mdi:star' : 'mdi:compass'} width={14} />
                        {quest.category} quest
                    </span>
                    {quest.status === 'completed' && (
                        <span className={styles.completedBadge}>
                            <Icon icon="mdi:check-circle" width={14} /> Completed
                        </span>
                    )}
                </div>
                <h1 className={styles.questTitle}>{quest.title}</h1>
                {quest.description && <p className={styles.questDesc}>{quest.description}</p>}
            </div>

            {/* Progress */}
            <div className={styles.progressSection}>
                <div className={styles.progressHeader}>
                    <span>Progress</span>
                    <span className={styles.progressPercent}>{quest.progress}%</span>
                </div>
                <div className={styles.progressBar}>
                    <div className={styles.progressFill} style={{
                        width: `${quest.progress}%`,
                        background: quest.status === 'completed' ? 'var(--color-success)' : 'var(--color-primary)'
                    }} />
                </div>
                <div className={styles.progressMeta}>
                    <span>{completedCount} of {quest.subtasks.length} tasks completed</span>
                    <span className={styles.xpReward}>
                        <Icon icon="mdi:star-four-points" width={14} />
                        {quest.xpReward} XP reward
                    </span>
                </div>
            </div>

            {/* Subtasks */}
            <div className={styles.subtaskSection}>
                <h3 className={styles.sectionTitle}>
                    <Icon icon="mdi:format-list-checks" width={20} />
                    Tasks
                </h3>
                <div className={styles.subtaskList}>
                    {quest.subtasks.map(s => (
                        <button key={s.id} className={`${styles.subtask} ${s.completed ? styles.subtaskDone : ''}`}
                            onClick={() => handleToggle(s.id)}>
                            <div className={styles.checkbox}>
                                {s.completed && <Icon icon="mdi:check" width={14} />}
                            </div>
                            <span>{s.title}</span>
                        </button>
                    ))}
                </div>
            </div>

            <div className={styles.actions}>
                <button className={styles.deleteBtn} onClick={handleDelete}>
                    <Icon icon="mdi:trash-can-outline" width={18} />
                    Delete Quest
                </button>
            </div>
        </div>
    );
}
