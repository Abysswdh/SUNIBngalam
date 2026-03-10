'use client';

import React, { useState } from 'react';
import { Icon } from '@iconify/react';
import { useRouter } from 'next/navigation';
import { getProfile } from '@/lib/store';
import { playSFX } from '@/lib/audioManager';
import styles from './page.module.css';

export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
    const [shaking, setShaking] = useState(false);
    const [loading, setLoading] = useState(false);

    const validate = (): boolean => {
        const newErrors: typeof errors = {};
        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Please enter a valid email address';
        }
        if (!password.trim()) {
            newErrors.password = 'Password is required';
        } else if (password.length < 6) {
            newErrors.password = 'Password must be at least 6 characters';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const triggerShake = () => {
        setShaking(true);
        playSFX('error');
        setTimeout(() => setShaking(false), 500);
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) {
            triggerShake();
            return;
        }

        setLoading(true);
        // Mock login — simulate async check
        setTimeout(() => {
            const profile = getProfile();
            if (!profile) {
                setErrors({ general: 'No account found. Please sign up first.' });
                triggerShake();
                setLoading(false);
                return;
            }
            playSFX('success');
            router.push(profile.onboardingComplete ? '/dashboard' : '/');
        }, 800);
    };

    return (
        <div className={styles.page}>
            <div className={`${styles.card} ${shaking ? styles.shake : ''}`}>
                <div className={styles.brand}>
                    <Icon icon="mdi:school" width={28} />
                    <span>Studium</span>
                </div>

                <h1 className={styles.title}>Welcome back</h1>
                <p className={styles.subtitle}>Log in to continue your adventure</p>

                {errors.general && (
                    <div className={styles.errorBanner}>
                        <Icon icon="mdi:alert-circle" width={18} />
                        <span>{errors.general}</span>
                    </div>
                )}

                <form onSubmit={handleLogin} className={styles.form} noValidate>
                    <div className={styles.field}>
                        <label className={styles.label}>Email</label>
                        <input
                            type="email"
                            className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                            placeholder="you@example.com"
                            value={email}
                            onChange={e => { setEmail(e.target.value); if (errors.email) setErrors(prev => ({ ...prev, email: undefined })); }}
                            required
                        />
                        {errors.email && <span className={styles.fieldError}>{errors.email}</span>}
                    </div>
                    <div className={styles.field}>
                        <label className={styles.label}>Password</label>
                        <input
                            type="password"
                            className={`${styles.input} ${errors.password ? styles.inputError : ''}`}
                            placeholder="••••••••"
                            value={password}
                            onChange={e => { setPassword(e.target.value); if (errors.password) setErrors(prev => ({ ...prev, password: undefined })); }}
                            required
                        />
                        {errors.password && <span className={styles.fieldError}>{errors.password}</span>}
                    </div>
                    <button type="submit" className={styles.loginBtn} disabled={loading}>
                        {loading ? (
                            <>
                                <Icon icon="mdi:loading" width={18} className={styles.spinning} />
                                Logging in...
                            </>
                        ) : (
                            'Log in'
                        )}
                    </button>
                </form>

                <div className={styles.divider}>
                    <span>or</span>
                </div>

                <button className={styles.googleBtn}>
                    <Icon icon="mdi:google" width={18} />
                    Continue with Google
                </button>

                <p className={styles.footer}>
                    Don&apos;t have an account?{' '}
                    <button className={styles.linkBtn} onClick={() => router.push('/')}>
                        Sign up
                    </button>
                </p>
            </div>
        </div>
    );
}
