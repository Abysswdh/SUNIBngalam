'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getNotes, createNote, deleteNote, type Note } from '@/lib/store';
import { useConsoleNavigation } from '@/hooks/useConsoleNavigation';
import styles from './page.module.css';

export default function NotesPage() {
    const router = useRouter();
    const [notes, setNotes] = useState<Note[]>([]);
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setNotes(getNotes()); setMounted(true); }, []);

    const handleNewNote = () => {
        const note = createNote();
        router.push(`/notes/${note.id}`);
    };

    const handleDelete = (e: React.MouseEvent, id: string) => {
        e.preventDefault(); e.stopPropagation();
        deleteNote(id); setNotes(getNotes());
    };

    const items = notes.length + 1;
    const { getItemProps, containerRef } = useConsoleNavigation({
        gridColumns: 3, itemCount: items,
        onSelect: (i) => {
            if (i === 0) handleNewNote();
            else if (notes[i - 1]) router.push(`/notes/${notes[i - 1].id}`);
        },
    });

    if (!mounted) return null;

    return (
        <div className={styles.page} ref={containerRef}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Notes</h2>
                    <p className={styles.subtitle}>{notes.length} notes</p>
                </div>
                <button className={styles.createBtn} onClick={handleNewNote}>
                    <Icon icon="mdi:plus" width={16} /> New Note
                </button>
            </div>

            <div className={styles.grid}>
                <div className={styles.createCard} {...getItemProps(0)}>
                    <Icon icon="mdi:note-plus-outline" width={28} />
                    <span>Create Note</span>
                </div>

                {notes.map((note, i) => (
                    <Link href={`/notes/${note.id}`} key={note.id} className={styles.noteCard} {...getItemProps(i + 1)}>
                        <div className={styles.noteColor} style={{ background: note.color }} />
                        <div className={styles.noteBody}>
                            <h3 className={styles.noteTitle}>{note.title || 'Untitled'}</h3>
                            <p className={styles.notePreview}>
                                {note.content ? note.content.slice(0, 80) + (note.content.length > 80 ? '...' : '') : 'Empty note'}
                            </p>
                            <div className={styles.noteMeta}>
                                <span>{new Date(note.updatedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                {note.pinned && <Icon icon="mdi:pin" width={12} />}
                            </div>
                        </div>
                        <button className={styles.deleteBtn} onClick={(e) => handleDelete(e, note.id)} title="Delete">
                            <Icon icon="mdi:trash-can-outline" width={14} />
                        </button>
                    </Link>
                ))}
            </div>

            {notes.length === 0 && (
                <div className={styles.emptyState}>
                    <Icon icon="mdi:notebook-outline" width={48} />
                    <h3>No notes yet</h3>
                    <p>Start writing to earn XP!</p>
                    <button className={styles.emptyBtn} onClick={handleNewNote}>
                        <Icon icon="mdi:plus" width={16} /> Create Note
                    </button>
                </div>
            )}
        </div>
    );
}
