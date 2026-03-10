'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Icon } from '@iconify/react';
import { useRouter, useParams } from 'next/navigation';
import { getNote, updateNote, deleteNote } from '@/lib/store';
import styles from './page.module.css';

const COLORS = ['#6C63FF', '#58CC02', '#FF9500', '#FF6584', '#3B82F6', '#EF4444', '#8B83FF', '#89E219'];

export default function NoteEditorPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [color, setColor] = useState(COLORS[0]);
    const [saved, setSaved] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const note = getNote(id);
        if (note) {
            setTitle(note.title);
            setContent(note.content);
            setColor(note.color);
        } else {
            router.replace('/notes');
        }
        setMounted(true);
    }, [id, router]);

    const save = useCallback(() => {
        updateNote(id, { title, content, color });
        setSaved(true);
    }, [id, title, content, color]);

    // Auto-save on change
    useEffect(() => {
        if (!mounted) return;
        setSaved(false);
        const timer = setTimeout(save, 800);
        return () => clearTimeout(timer);
    }, [title, content, color, save, mounted]);

    // Escape to go back
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                save();
                router.push('/notes');
            }
        };
        window.addEventListener('keydown', handleKey);
        return () => window.removeEventListener('keydown', handleKey);
    }, [save, router]);

    const handleDelete = () => {
        deleteNote(id);
        router.push('/notes');
    };

    const wordCount = content.trim() ? content.trim().split(/\s+/).length : 0;

    if (!mounted) return null;

    return (
        <div className={styles.editor}>
            <div className={styles.toolbar}>
                <button className={styles.backBtn} onClick={() => { save(); router.push('/notes'); }}>
                    <Icon icon="mdi:arrow-left" width={20} />
                    <span>Notes</span>
                </button>

                <div className={styles.toolbarCenter}>
                    <div className={styles.saveStatus}>
                        <Icon icon={saved ? 'mdi:check-circle' : 'mdi:loading'} width={14}
                            style={{ color: saved ? 'var(--color-success)' : 'var(--text-tertiary)' }}
                            className={!saved ? styles.spinning : ''} />
                        <span>{saved ? 'Saved' : 'Saving...'}</span>
                    </div>
                </div>

                <div className={styles.toolbarRight}>
                    <div className={styles.colorPicker}>
                        {COLORS.map(c => (
                            <button
                                key={c}
                                className={`${styles.colorDot} ${color === c ? styles.colorActive : ''}`}
                                style={{ background: c }}
                                onClick={() => setColor(c)}
                            />
                        ))}
                    </div>
                    <button className={styles.deleteBtn} onClick={handleDelete} title="Delete note">
                        <Icon icon="mdi:trash-can-outline" width={18} />
                    </button>
                </div>
            </div>

            <div className={styles.colorBar} style={{ background: color }} />

            <div className={styles.editorContent}>
                <input
                    className={styles.titleInput}
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Note title..."
                />
                <textarea
                    className={styles.contentInput}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Start writing..."
                />
            </div>

            <div className={styles.footer}>
                <span>{wordCount} word{wordCount !== 1 ? 's' : ''}</span>
                <span className={styles.kbd}>Esc</span> to go back
            </div>
        </div>
    );
}
