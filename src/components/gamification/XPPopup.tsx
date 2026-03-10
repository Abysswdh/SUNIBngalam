'use client';

import React, { useEffect, useState } from 'react';

interface XPPopupProps {
    amount: number;
    onDone?: () => void;
}

export default function XPPopup({ amount, onDone }: XPPopupProps) {
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        const t = setTimeout(() => {
            setVisible(false);
            onDone?.();
        }, 1400);
        return () => clearTimeout(t);
    }, [onDone]);

    if (!visible) return null;

    return (
        <div style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            zIndex: 9999,
            pointerEvents: 'none',
            animation: 'xpPop 1.4s ease forwards',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(245, 158, 11, 0.95)',
            color: 'white',
            padding: '10px 20px',
            borderRadius: '12px',
            fontWeight: 800,
            fontSize: '1.25rem',
            boxShadow: '0 4px 20px rgba(245, 158, 11, 0.3)',
            letterSpacing: '-0.5px',
        }}>
            +{amount} XP ⭐
        </div>
    );
}
