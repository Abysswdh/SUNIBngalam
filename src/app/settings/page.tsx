'use client';

import React, { useState, useEffect } from 'react';
import { Icon } from '@iconify/react';
import { getSettings, updateSettings, type AppSettings } from '@/lib/store';
import { configureAudio, playSFX } from '@/lib/audioManager';
import styles from './page.module.css';

export default function SettingsPage() {
    const [settings, setSettings] = useState<AppSettings | null>(null);
    const [mounted, setMounted] = useState(false);
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        setSettings(getSettings());
        setMounted(true);
    }, []);

    const handleChange = (key: keyof AppSettings, value: number | boolean | string) => {
        if (!settings) return;
        const updated = { ...settings, [key]: value };
        setSettings(updated);
        updateSettings(updated);

        // Sync audio settings
        if (key === 'soundEnabled') configureAudio({ sfxEnabled: value as boolean });
        if (key === 'bgmEnabled') configureAudio({ bgmEnabled: value as boolean });
        if (key === 'sfxVolume') configureAudio({ sfxVolume: value as number });
        if (key === 'bgmVolume') configureAudio({ bgmVolume: value as number });

        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
    };

    const handleReset = () => {
        if (confirm('Are you sure? This will delete all your data including notes, quests, and progress.')) {
            localStorage.clear();
            window.location.href = '/';
        }
    };

    if (!mounted || !settings) return null;

    return (
        <div className={styles.page}>
            <div className={styles.header}>
                <h2 className={styles.title}>Settings</h2>
                {saved && (
                    <span className={styles.savedBadge}>
                        <Icon icon="mdi:check-circle" width={16} /> Saved
                    </span>
                )}
            </div>

            {/* Pomodoro Timer */}
            <section className={styles.section}>
                <div className={styles.secHeader}>
                    <Icon icon="mdi:timer-outline" width={20} />
                    <h3>Study Timer</h3>
                </div>
                <p className={styles.secDesc}>Configure your Pomodoro study sessions</p>
                <div className={styles.settingsGrid}>
                    <div className={styles.settingRow}>
                        <div className={styles.settingInfo}>
                            <span className={styles.settingLabel}>Focus Duration</span>
                            <span className={styles.settingHelper}>How long each work session lasts</span>
                        </div>
                        <div className={styles.numberControl}>
                            <button onClick={() => handleChange('pomodoroWork', Math.max(5, settings.pomodoroWork - 5))}>−</button>
                            <span>{settings.pomodoroWork} min</span>
                            <button onClick={() => handleChange('pomodoroWork', Math.min(120, settings.pomodoroWork + 5))}>+</button>
                        </div>
                    </div>
                    <div className={styles.settingRow}>
                        <div className={styles.settingInfo}>
                            <span className={styles.settingLabel}>Short Break</span>
                            <span className={styles.settingHelper}>Rest between work sessions</span>
                        </div>
                        <div className={styles.numberControl}>
                            <button onClick={() => handleChange('pomodoroBreak', Math.max(1, settings.pomodoroBreak - 1))}>−</button>
                            <span>{settings.pomodoroBreak} min</span>
                            <button onClick={() => handleChange('pomodoroBreak', Math.min(30, settings.pomodoroBreak + 1))}>+</button>
                        </div>
                    </div>
                    <div className={styles.settingRow}>
                        <div className={styles.settingInfo}>
                            <span className={styles.settingLabel}>Long Break</span>
                            <span className={styles.settingHelper}>Rest after a set of sessions</span>
                        </div>
                        <div className={styles.numberControl}>
                            <button onClick={() => handleChange('pomodoroLongBreak', Math.max(5, settings.pomodoroLongBreak - 5))}>−</button>
                            <span>{settings.pomodoroLongBreak} min</span>
                            <button onClick={() => handleChange('pomodoroLongBreak', Math.min(60, settings.pomodoroLongBreak + 5))}>+</button>
                        </div>
                    </div>
                    <div className={styles.settingRow}>
                        <div className={styles.settingInfo}>
                            <span className={styles.settingLabel}>Sessions before Long Break</span>
                            <span className={styles.settingHelper}>Number of focus sessions</span>
                        </div>
                        <div className={styles.numberControl}>
                            <button onClick={() => handleChange('sessionsBeforeLongBreak', Math.max(2, settings.sessionsBeforeLongBreak - 1))}>−</button>
                            <span>{settings.sessionsBeforeLongBreak}</span>
                            <button onClick={() => handleChange('sessionsBeforeLongBreak', Math.min(8, settings.sessionsBeforeLongBreak + 1))}>+</button>
                        </div>
                    </div>
                </div>
            </section>

            {/* Sound & Music */}
            <section className={styles.section}>
                <div className={styles.secHeader}>
                    <Icon icon="mdi:volume-high" width={20} />
                    <h3>Sound & Music</h3>
                </div>
                <p className={styles.secDesc}>Configure audio feedback and background music</p>
                <div className={styles.settingsGrid}>
                    <div className={styles.settingRow}>
                        <div className={styles.settingInfo}>
                            <span className={styles.settingLabel}>Sound Effects</span>
                            <span className={styles.settingHelper}>UI clicks, rewards, and interaction sounds</span>
                        </div>
                        <button className={`${styles.toggle} ${settings.soundEnabled ? styles.toggleOn : ''}`}
                            onClick={() => handleChange('soundEnabled', !settings.soundEnabled)}>
                            <div className={styles.toggleDot} />
                        </button>
                    </div>
                    {settings.soundEnabled && (
                        <div className={styles.settingRow}>
                            <div className={styles.settingInfo}>
                                <span className={styles.settingLabel}>SFX Volume</span>
                            </div>
                            <div className={styles.volumeControl}>
                                <Icon icon="mdi:volume-low" width={14} />
                                <input type="range" min="0" max="1" step="0.05"
                                    value={settings.sfxVolume}
                                    onChange={e => handleChange('sfxVolume', parseFloat(e.target.value))}
                                    className={styles.slider}
                                    onMouseUp={() => playSFX('click')}
                                />
                                <Icon icon="mdi:volume-high" width={14} />
                                <span className={styles.volumeValue}>{Math.round(settings.sfxVolume * 100)}%</span>
                            </div>
                        </div>
                    )}
                    <div className={styles.settingRow}>
                        <div className={styles.settingInfo}>
                            <span className={styles.settingLabel}>Background Music</span>
                            <span className={styles.settingHelper}>Context-adaptive ambient music while studying</span>
                        </div>
                        <button className={`${styles.toggle} ${settings.bgmEnabled ? styles.toggleOn : ''}`}
                            onClick={() => handleChange('bgmEnabled', !settings.bgmEnabled)}>
                            <div className={styles.toggleDot} />
                        </button>
                    </div>
                    {settings.bgmEnabled && (
                        <div className={styles.settingRow}>
                            <div className={styles.settingInfo}>
                                <span className={styles.settingLabel}>BGM Volume</span>
                            </div>
                            <div className={styles.volumeControl}>
                                <Icon icon="mdi:music-note" width={14} />
                                <input type="range" min="0" max="1" step="0.05"
                                    value={settings.bgmVolume}
                                    onChange={e => handleChange('bgmVolume', parseFloat(e.target.value))}
                                    className={styles.slider}
                                />
                                <Icon icon="mdi:music" width={14} />
                                <span className={styles.volumeValue}>{Math.round(settings.bgmVolume * 100)}%</span>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* Danger Zone */}
            <section className={`${styles.section} ${styles.dangerSection}`}>
                <div className={styles.secHeader}>
                    <Icon icon="mdi:alert-circle-outline" width={20} style={{ color: 'var(--color-danger)' }} />
                    <h3 style={{ color: 'var(--color-danger)' }}>Danger Zone</h3>
                </div>
                <div className={styles.settingRow}>
                    <div className={styles.settingInfo}>
                        <span className={styles.settingLabel}>Reset All Data</span>
                        <span className={styles.settingHelper}>Permanently delete all notes, quests, progress, and settings</span>
                    </div>
                    <button className={styles.dangerBtn} onClick={handleReset}>
                        <Icon icon="mdi:delete-forever" width={16} />
                        Reset
                    </button>
                </div>
            </section>
        </div>
    );
}
