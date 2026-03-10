'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import styles from './AppShell.module.css';

// Pages that don't show the shell (landing, login, onboarding)
const SHELL_EXCLUDED = ['/', '/login'];

export default function AppShell({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const showShell = !SHELL_EXCLUDED.includes(pathname);

    if (!showShell) {
        return <>{children}</>;
    }

    return (
        <div className={styles.shell}>
            <Sidebar />
            <TopBar />
            <main className={styles.main}>
                <div className={styles.content} key={pathname}>
                    {children}
                </div>
            </main>
        </div>
    );
}
