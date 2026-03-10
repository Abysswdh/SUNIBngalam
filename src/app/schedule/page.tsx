'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { getEvents, createEvent, deleteEvent, type ScheduleEvent } from '@/lib/store';
import styles from './page.module.css';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function getDaysInMonth(year: number, month: number) {
    return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
    return new Date(year, month, 1).getDay();
}

export default function SchedulePage() {
    const [events, setEvents] = useState<ScheduleEvent[]>([]);
    const [year, setYear] = useState(new Date().getFullYear());
    const [month, setMonth] = useState(new Date().getMonth());
    const [selectedDate, setSelectedDate] = useState<string | null>(null);
    const [showCreate, setShowCreate] = useState(false);
    const [newTitle, setNewTitle] = useState('');
    const [newStart, setNewStart] = useState('09:00');
    const [newEnd, setNewEnd] = useState('10:00');
    const [newCat, setNewCat] = useState<ScheduleEvent['category']>('study');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setEvents(getEvents());
        setSelectedDate(new Date().toISOString().split('T')[0]);
        setMounted(true);
    }, []);

    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const today = new Date().toISOString().split('T')[0];

    const calendarDays: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) calendarDays.push(null);
    for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

    const getDateStr = (day: number) => {
        const m = String(month + 1).padStart(2, '0');
        const d = String(day).padStart(2, '0');
        return `${year}-${m}-${d}`;
    };

    const getEventsForDate = (date: string) => events.filter(e => e.date === date);

    const handlePrevMonth = () => {
        if (month === 0) { setMonth(11); setYear(y => y - 1); }
        else setMonth(m => m - 1);
    };

    const handleNextMonth = () => {
        if (month === 11) { setMonth(0); setYear(y => y + 1); }
        else setMonth(m => m + 1);
    };

    const handleCreate = () => {
        if (!newTitle.trim() || !selectedDate) return;
        createEvent(newTitle, selectedDate, newStart, newEnd, newCat);
        setEvents(getEvents());
        setShowCreate(false);
        setNewTitle('');
    };

    const handleDeleteEvent = (id: string) => {
        deleteEvent(id);
        setEvents(getEvents());
    };

    const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];

    const catIcon: Record<string, string> = {
        study: 'mdi:book-open-variant',
        deadline: 'mdi:flag-triangle',
        event: 'mdi:calendar-star',
        break: 'mdi:coffee',
    };

    if (!mounted) return null;

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <div>
                    <h2 className={styles.title}>Schedule</h2>
                    <p className={styles.subtitle}>{events.length} events planned</p>
                </div>
                <button className={styles.addBtn} onClick={() => setShowCreate(true)}>
                    <Icon icon="mdi:plus" width={20} />
                    Add Event
                </button>
            </div>

            <div className={styles.layout}>
                {/* Calendar */}
                <div className={styles.calendar}>
                    <div className={styles.calHeader}>
                        <button className={styles.navBtn} onClick={handlePrevMonth}>
                            <Icon icon="mdi:chevron-left" width={22} />
                        </button>
                        <h3 className={styles.calMonth}>{MONTHS[month]} {year}</h3>
                        <button className={styles.navBtn} onClick={handleNextMonth}>
                            <Icon icon="mdi:chevron-right" width={22} />
                        </button>
                    </div>

                    <div className={styles.weekdays}>
                        {WEEKDAYS.map(d => <div key={d} className={styles.weekday}>{d}</div>)}
                    </div>

                    <div className={styles.grid}>
                        {calendarDays.map((day, i) => {
                            if (day === null) return <div key={`empty-${i}`} className={styles.emptyCell} />;
                            const dateStr = getDateStr(day);
                            const dayEvents = getEventsForDate(dateStr);
                            const isToday = dateStr === today;
                            const isSelected = dateStr === selectedDate;

                            return (
                                <button key={dateStr} className={`${styles.dayCell} ${isToday ? styles.today : ''} ${isSelected ? styles.selected : ''}`}
                                    onClick={() => setSelectedDate(dateStr)}>
                                    <span className={styles.dayNum}>{day}</span>
                                    {dayEvents.length > 0 && (
                                        <div className={styles.eventDots}>
                                            {dayEvents.slice(0, 3).map(e => (
                                                <div key={e.id} className={styles.eventDot} style={{ background: e.color }} />
                                            ))}
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Detail Panel */}
                <div className={styles.detail}>
                    <h3 className={styles.detailTitle}>
                        {selectedDate ? new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : 'Select a date'}
                    </h3>

                    {selectedEvents.length > 0 ? (
                        <div className={styles.eventList}>
                            {selectedEvents.map(e => (
                                <div key={e.id} className={styles.eventCard}>
                                    <div className={styles.eventColorBar} style={{ background: e.color }} />
                                    <div className={styles.eventInfo}>
                                        <div className={styles.eventTop}>
                                            <Icon icon={catIcon[e.category]} width={16} style={{ color: e.color }} />
                                            <span className={styles.eventTime}>{e.startTime} — {e.endTime}</span>
                                            <button className={styles.eventDelete} onClick={() => handleDeleteEvent(e.id)}>
                                                <Icon icon="mdi:close" width={14} />
                                            </button>
                                        </div>
                                        <h4 className={styles.eventTitle}>{e.title}</h4>
                                        <span className={styles.eventCat}>{e.category}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className={styles.emptyDay}>
                            <Icon icon="mdi:calendar-blank" width={36} />
                            <p>No events on this day</p>
                            <button className={styles.addSmall} onClick={() => setShowCreate(true)}>
                                <Icon icon="mdi:plus" width={16} /> Add Event
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Create Modal */}
            {showCreate && (
                <div className={styles.modalOverlay} onClick={() => setShowCreate(false)}>
                    <div className={styles.modal} onClick={e => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <Icon icon="mdi:calendar-plus" width={24} />
                            <h3>Add Event</h3>
                            <button className={styles.closeBtn} onClick={() => setShowCreate(false)}>
                                <Icon icon="mdi:close" width={20} />
                            </button>
                        </div>
                        <div className={styles.modalBody}>
                            <label className={styles.label}>Event Title</label>
                            <input className={styles.input} value={newTitle} onChange={e => setNewTitle(e.target.value)}
                                placeholder="e.g. Study Math" autoFocus />

                            <div className={styles.timeRow}>
                                <div>
                                    <label className={styles.label}>Start Time</label>
                                    <input className={styles.input} type="time" value={newStart} onChange={e => setNewStart(e.target.value)} />
                                </div>
                                <div>
                                    <label className={styles.label}>End Time</label>
                                    <input className={styles.input} type="time" value={newEnd} onChange={e => setNewEnd(e.target.value)} />
                                </div>
                            </div>

                            <label className={styles.label}>Category</label>
                            <div className={styles.catGrid}>
                                {(['study', 'deadline', 'event', 'break'] as const).map(c => (
                                    <button key={c} className={`${styles.catBtn} ${newCat === c ? styles.catActive : ''}`}
                                        onClick={() => setNewCat(c)}>
                                        <Icon icon={catIcon[c]} width={16} />
                                        {c}
                                    </button>
                                ))}
                            </div>

                            <button className={styles.submitBtn} onClick={handleCreate} disabled={!newTitle.trim()}>
                                <Icon icon="mdi:check" width={18} /> Save Event
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
