"use client";

import React, { useEffect, useRef, useState } from 'react';

/**
 * Tracks whether an element has scrolled into view.
 *
 * Typed on `HTMLElement` rather than a specific tag so one hook serves every wrapper;
 * `Reveal` below renders through `React.ElementType`, which keeps the ref assignable
 * whichever tag the caller asks for.
 */
export const useInView = (options?: IntersectionObserverInit) => {
    const ref = useRef<HTMLElement | null>(null);
    const [isInView, setInView] = useState(false);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;

        // Without IntersectionObserver, show everything rather than nothing.
        if (typeof IntersectionObserver === 'undefined') {
            const frame = requestAnimationFrame(() => setInView(true));
            return () => cancelAnimationFrame(frame);
        }

        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                setInView(true);
                // One-shot: re-animating on every scroll past is distracting.
                observer.disconnect();
            }
        }, { rootMargin: '0px 0px -12% 0px', threshold: 0.15, ...options });

        observer.observe(node);
        return () => observer.disconnect();
    }, [options]);

    return { ref, isInView };
};

interface RevealProps {
    children: React.ReactNode;
    /** Stagger, in ms, so a grid cascades rather than snapping in as one block. */
    delay?: number;
    className?: string;
    as?: 'div' | 'li' | 'section' | 'article';
}

/**
 * Reveals its children once they scroll into view.
 *
 * The hidden state lives in CSS behind a `prefers-reduced-motion: no-preference` guard
 * (see globals.css), so a visitor who has asked for less motion sees the content straight
 * away instead of waiting on an animation that will never run.
 */
export const Reveal = ({ children, delay = 0, className = '', as = 'div' }: RevealProps) => {
    const { ref, isInView } = useInView();
    const Tag = as as React.ElementType;

    return (
        <Tag
            ref={ref}
            className={`reveal ${isInView ? 'is-visible' : ''} ${className}`}
            style={{ animationDelay: `${delay}ms` }}
        >
            {children}
        </Tag>
    );
};
