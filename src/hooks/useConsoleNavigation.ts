'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseConsoleNavigationOptions {
    gridColumns?: number;
    itemCount: number;
    onSelect?: (index: number) => void;
    onEscape?: () => void;
    enabled?: boolean;
    loop?: boolean;
}

export function useConsoleNavigation({
    gridColumns = 1,
    itemCount,
    onSelect,
    onEscape,
    enabled = true,
    loop = true,
}: UseConsoleNavigationOptions) {
    const [focusedIndex, setFocusedIndex] = useState(-1);
    const containerRef = useRef<HTMLDivElement>(null);

    const moveFocus = useCallback(
        (direction: 'up' | 'down' | 'left' | 'right') => {
            if (itemCount === 0) return;

            setFocusedIndex((prev) => {
                let next = prev;

                if (prev === -1) return 0;

                switch (direction) {
                    case 'up':
                        next = prev - gridColumns;
                        if (next < 0) next = loop ? itemCount + next : prev;
                        break;
                    case 'down':
                        next = prev + gridColumns;
                        if (next >= itemCount) next = loop ? next - itemCount : prev;
                        break;
                    case 'left':
                        next = prev - 1;
                        if (next < 0) next = loop ? itemCount - 1 : prev;
                        break;
                    case 'right':
                        next = prev + 1;
                        if (next >= itemCount) next = loop ? 0 : prev;
                        break;
                }

                return Math.max(0, Math.min(next, itemCount - 1));
            });
        },
        [gridColumns, itemCount, loop]
    );

    useEffect(() => {
        if (!enabled) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            // Don't capture keys when typing in inputs
            const target = e.target as HTMLElement;
            if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
                return;
            }

            switch (e.key) {
                case 'ArrowUp':
                    e.preventDefault();
                    moveFocus('up');
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    moveFocus('down');
                    break;
                case 'ArrowLeft':
                    e.preventDefault();
                    moveFocus('left');
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    moveFocus('right');
                    break;
                case 'Enter':
                    e.preventDefault();
                    if (focusedIndex >= 0 && onSelect) {
                        onSelect(focusedIndex);
                    }
                    break;
                case 'Escape':
                    e.preventDefault();
                    if (onEscape) onEscape();
                    break;
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [enabled, moveFocus, focusedIndex, onSelect, onEscape]);

    // Scroll focused element into view
    useEffect(() => {
        if (focusedIndex >= 0 && containerRef.current) {
            const items = containerRef.current.querySelectorAll('[data-nav-item]');
            const item = items[focusedIndex] as HTMLElement;
            if (item) {
                item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }, [focusedIndex]);

    const getItemProps = (index: number) => ({
        'data-nav-item': true,
        'data-nav-focused': focusedIndex === index ? true : undefined,
        onClick: () => {
            setFocusedIndex(index);
            if (onSelect) onSelect(index);
        },
        onMouseEnter: () => setFocusedIndex(index),
    });

    return {
        focusedIndex,
        setFocusedIndex,
        containerRef,
        getItemProps,
    };
}
