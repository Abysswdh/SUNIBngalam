'use client';

import React, { useEffect, useState } from 'react';
import { Icon } from '@iconify/react';

interface LevelUpModalProps {
    level: number;
    title: string;
    onClose: () => void;
}

export default function LevelUpModal({ level, title, onClose }: LevelUpModalProps) {
    const [show, setShow] = useState(false);

    useEffect(() => {
        requestAnimationFrame(() => setShow(true));
        const t = setTimeout(onClose, 4000);
        return () => clearTimeout(t);
    }, [onClose]);

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'rgba(15, 23, 42, 0.6)',
            backdropFilter: 'blur(4px)',
            opacity: show ? 1 : 0,
            transition: 'opacity 0.3s ease',
        }} onClick={onClose}>
            <div style={{
                background: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 50%, #FDE68A 100%)',
                borderRadius: '20px',
                padding: '36px 48px',
                textAlign: 'center',
                transform: show ? 'scale(1)' : 'scale(0.8)',
                transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                boxShadow: '0 20px 60px rgba(245, 158, 11, 0.25), 0 0 0 1px rgba(245, 158, 11, 0.1)',
                maxWidth: '360px',
                width: '90%',
                animation: 'levelUpGlow 2s ease-in-out infinite',
            }} onClick={e => e.stopPropagation()}>
                {/* Particles */}
                <div style={{ position: 'relative', marginBottom: '8px' }}>
                    {['🎉', '⭐', '🏆', '✨', '🎊', '💫'].map((emoji, i) => (
                        <span key={i} style={{
                            position: 'absolute',
                            left: `${20 + i * 12}%`,
                            top: '-10px',
                            fontSize: '18px',
                            animation: `confettiBurst 1.5s ease ${i * 0.1}s forwards`,
                        }}>{emoji}</span>
                    ))}
                </div>

                <Icon icon="mdi:star-four-points" width={48} style={{ color: '#F59E0B', marginBottom: '8px' }} />
                <h2 style={{
                    fontSize: '1.5rem',
                    fontWeight: 800,
                    color: '#92400E',
                    letterSpacing: '-0.5px',
                    marginBottom: '4px',
                }}>
                    Level Up!
                </h2>
                <div style={{
                    fontSize: '3rem',
                    fontWeight: 800,
                    color: '#D97706',
                    lineHeight: 1,
                    marginBottom: '8px',
                }}>
                    {level}
                </div>
                <p style={{
                    fontSize: '0.875rem',
                    color: '#92400E',
                    fontWeight: 600,
                }}>
                    {title}
                </p>
                <button onClick={onClose} style={{
                    marginTop: '16px',
                    padding: '8px 24px',
                    borderRadius: '9999px',
                    background: '#F59E0B',
                    color: 'white',
                    fontWeight: 700,
                    fontSize: '0.8125rem',
                    border: 'none',
                    cursor: 'pointer',
                }}>
                    Awesome!
                </button>
            </div>
        </div>
    );
}
