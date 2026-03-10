'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Icon } from '@iconify/react';
import { getProfile, getEnergy, getSettings, startSession, completeSession, consumeEnergy, getTodayStudyMinutes, getTodaySessions } from '@/lib/store';
import { formatStudyTime, getEnergyStatus } from '@/lib/gamification';
import styles from './page.module.css';

type TimerState = 'idle' | 'work' | 'break' | 'longBreak';

export default function StudyRoomPage() {
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [totalTime, setTotalTime] = useState(25 * 60);
    const [running, setRunning] = useState(false);
    const [timerState, setTimerState] = useState<TimerState>('idle');
    const [sessionCount, setSessionCount] = useState(0);
    const [energy, setEnergy] = useState(100);
    const [studyMinutes, setStudyMinutes] = useState(0);
    const [todaySessions, setTodaySessions] = useState(0);
    const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
    const [mounted, setMounted] = useState(false);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);
    const startTimeRef = useRef<number>(0);

    useEffect(() => {
        const settings = getSettings();
        setTimeLeft(settings.pomodoroWork * 60);
        setTotalTime(settings.pomodoroWork * 60);
        setEnergy(getEnergy());
        setStudyMinutes(getTodayStudyMinutes());
        setTodaySessions(getTodaySessions().length);
        setMounted(true);
    }, []);

    const handleComplete = useCallback(() => {
        setRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);

        const settings = getSettings();

        if (timerState === 'work') {
            // Complete the study session
            const duration = Math.round((Date.now() - startTimeRef.current) / 60000);
            if (currentSessionId) {
                completeSession(currentSessionId, Math.max(duration, settings.pomodoroWork));
            }
            setSessionCount(prev => prev + 1);
            setStudyMinutes(getTodayStudyMinutes());
            setTodaySessions(getTodaySessions().length);
            setEnergy(getEnergy());

            // Switch to break
            const isLongBreak = (sessionCount + 1) % settings.sessionsBeforeLongBreak === 0;
            if (isLongBreak) {
                setTimerState('longBreak');
                setTimeLeft(settings.pomodoroLongBreak * 60);
                setTotalTime(settings.pomodoroLongBreak * 60);
            } else {
                setTimerState('break');
                setTimeLeft(settings.pomodoroBreak * 60);
                setTotalTime(settings.pomodoroBreak * 60);
            }
        } else {
            // Break is over, ready for work
            setTimerState('idle');
            setTimeLeft(settings.pomodoroWork * 60);
            setTotalTime(settings.pomodoroWork * 60);
        }
    }, [timerState, currentSessionId, sessionCount]);

    useEffect(() => {
        if (running && timeLeft > 0) {
            intervalRef.current = setInterval(() => {
                setTimeLeft(prev => {
                    if (prev <= 1) {
                        handleComplete();
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
        }
        return () => {
            if (intervalRef.current) clearInterval(intervalRef.current);
        };
    }, [running, handleComplete]);

    const handleStart = () => {
        if (timerState === 'idle') {
            setTimerState('work');
            const session = startSession('pomodoro');
            setCurrentSessionId(session.id);
            startTimeRef.current = Date.now();
        }
        setRunning(true);
    };

    const handlePause = () => {
        setRunning(false);
    };

    const handleReset = () => {
        setRunning(false);
        if (intervalRef.current) clearInterval(intervalRef.current);
        const settings = getSettings();
        setTimerState('idle');
        setTimeLeft(settings.pomodoroWork * 60);
        setTotalTime(settings.pomodoroWork * 60);
        setCurrentSessionId(null);
    };

    const handleSkip = () => {
        handleComplete();
    };

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    const progress = totalTime > 0 ? ((totalTime - timeLeft) / totalTime) * 100 : 0;
    const circumference = 2 * Math.PI * 140;
    const strokeDasharray = `${(progress / 100) * circumference} ${circumference}`;
    const energyStatus = getEnergyStatus(energy);

    const stateLabels: Record<TimerState, string> = {
        idle: 'Ready to Focus',
        work: 'Focus Time',
        break: 'Short Break',
        longBreak: 'Long Break',
    };

    const stateColors: Record<TimerState, string> = {
        idle: 'var(--color-primary)',
        work: 'var(--color-primary)',
        break: 'var(--color-success)',
        longBreak: 'var(--color-info)',
    };

    if (!mounted) return null;

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h2 className={styles.title}>Study Room</h2>
                <p className={styles.subtitle}>{stateLabels[timerState]}</p>
            </div>

            <div className={styles.timerSection}>
                {/* Timer Circle */}
                <div className={styles.timerWrap}>
                    <svg className={styles.timerSvg} viewBox="0 0 300 300">
                        {/* Background circle */}
                        <circle cx="150" cy="150" r="140" fill="none" stroke="var(--bg-input)" strokeWidth="8" />
                        {/* Progress circle */}
                        <circle cx="150" cy="150" r="140" fill="none" stroke={stateColors[timerState]}
                            strokeWidth="8" strokeLinecap="round"
                            strokeDasharray={strokeDasharray}
                            strokeDashoffset={circumference * 0.25}
                            className={styles.progressCircle}
                            style={{ transition: 'stroke-dasharray 1s ease' }}
                        />
                    </svg>
                    <div className={styles.timerContent}>
                        <span className={styles.timerTime} style={{ color: stateColors[timerState] }}>
                            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
                        </span>
                        <span className={styles.timerLabel}>{stateLabels[timerState]}</span>
                    </div>
                </div>

                {/* Controls */}
                <div className={styles.controls}>
                    {!running ? (
                        <button className={styles.playBtn} onClick={handleStart} style={{ background: stateColors[timerState] }}>
                            <Icon icon="mdi:play" width={28} />
                        </button>
                    ) : (
                        <button className={styles.pauseBtn} onClick={handlePause}>
                            <Icon icon="mdi:pause" width={28} />
                        </button>
                    )}
                    {(timerState !== 'idle') && (
                        <>
                            <button className={styles.controlBtn} onClick={handleSkip} title="Skip">
                                <Icon icon="mdi:skip-next" width={22} />
                            </button>
                            <button className={styles.controlBtn} onClick={handleReset} title="Reset">
                                <Icon icon="mdi:refresh" width={22} />
                            </button>
                        </>
                    )}
                </div>
            </div>

            {/* Stats Row */}
            <div className={styles.statsRow}>
                <div className={styles.statCard}>
                    <Icon icon="mdi:timer-check" width={22} style={{ color: 'var(--color-primary)' }} />
                    <div className={styles.statInfo}>
                        <span className={styles.statValue}>{todaySessions}</span>
                        <span className={styles.statLabel}>Sessions Today</span>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <Icon icon="mdi:clock-outline" width={22} style={{ color: 'var(--color-success)' }} />
                    <div className={styles.statInfo}>
                        <span className={styles.statValue}>{formatStudyTime(studyMinutes) || '0m'}</span>
                        <span className={styles.statLabel}>Study Time</span>
                    </div>
                </div>

                <div className={styles.statCard}>
                    <Icon icon={energyStatus.icon} width={22} style={{ color: energyStatus.color }} />
                    <div className={styles.statInfo}>
                        <span className={styles.statValue} style={{ color: energyStatus.color }}>{energy}%</span>
                        <span className={styles.statLabel}>Energy</span>
                    </div>
                    <div className={styles.miniEnergyBar}>
                        <div className={styles.miniEnergyFill} style={{ width: `${energy}%`, background: energyStatus.color }} />
                    </div>
                </div>

                <div className={styles.statCard}>
                    <Icon icon="mdi:fire" width={22} style={{ color: '#ff6b6b' }} />
                    <div className={styles.statInfo}>
                        <span className={styles.statValue}>{sessionCount}</span>
                        <span className={styles.statLabel}>This Run</span>
                    </div>
                </div>
            </div>

            {/* Tips */}
            <div className={styles.tipsSection}>
                <h3 className={styles.tipsTitle}>
                    <Icon icon="mdi:lightbulb-outline" width={18} />
                    Focus Tips
                </h3>
                <div className={styles.tipsList}>
                    <div className={styles.tip}>
                        <Icon icon="mdi:headphones" width={16} />
                        <span>Put on ambient music or white noise</span>
                    </div>
                    <div className={styles.tip}>
                        <Icon icon="mdi:phone-off" width={16} />
                        <span>Keep your phone in another room</span>
                    </div>
                    <div className={styles.tip}>
                        <Icon icon="mdi:water" width={16} />
                        <span>Have water nearby to stay hydrated</span>
                    </div>
                    <div className={styles.tip}>
                        <Icon icon="mdi:stretch" width={16} />
                        <span>Stretch during breaks to stay fresh</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
