"use client";

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { API_URL, dbService } from '@/services/api';
import { LogoMark } from '@/components/ui/LogoMark';

/**
 * The landing page's footer, laid out as the title block of a drawing sheet.
 *
 * The page is drawn on the editor's canvas from the hero down, so it ends the way a technical
 * drawing does: a ruled box in the bottom corner that says what this is, who drew it and which
 * revision you are looking at. That is not decoration — every cell is a fact, and the revision
 * is read from the running backend (`GET /version`, the same call the editor's Info dialog
 * makes), so it cannot fall behind a release the way a typed-in number would.
 *
 * Above it, the ordinary furniture: what the product is and three short columns of links, each
 * of which goes somewhere that exists. No buttons — the closing section directly above has them.
 */

const COLUMNS: { title: string; links: { label: string; href: string; external?: boolean }[] }[] = [
    {
        title: 'Product',
        links: [
            { label: 'Editor', href: '/app' },
            { label: 'Features', href: '#features' },
            { label: 'Templates', href: '#templates' },
        ],
    },
    {
        title: 'Resources',
        links: [
            { label: 'Docs', href: '/docs' },
            { label: 'Supported engines', href: '/docs#dialects' },
            { label: 'API reference', href: `${API_URL}/swagger-ui.html`, external: true },
        ],
    },
    {
        title: 'Contact',
        links: [
            { label: 'GitHub', href: 'https://github.com/Srivatsa-Nayak', external: true },
            { label: 'Email', href: 'mailto:nayaksrivatsa15@gmail.com' },
        ],
    },
];

const FooterLink = ({ label, href, external }: { label: string; href: string; external?: boolean }) => {
    const className = 'text-sm text-ink-500 transition-colors hover:text-ink-900';
    if (href.startsWith('/') && !external) {
        return <Link href={href} className={className}>{label}</Link>;
    }
    return external
        ? <a href={href} target="_blank" rel="noopener noreferrer" className={className}>{label}</a>
        : <a href={href} className={className}>{label}</a>;
};

/** One ruled cell of the title block: a small caption over its value. */
const Cell = ({ label, children, className = '' }: {
    label: string;
    children: React.ReactNode;
    className?: string;
}) => (
    <div className={`min-w-0 px-4 py-3 ${className}`}>
        <dt className="text-[11px] text-ink-400">{label}</dt>
        <dd className="mt-0.5 truncate text-sm font-medium text-ink-800">{children}</dd>
    </div>
);

/** The year never changes while the page is open, so there is nothing to subscribe to. */
const subscribeToNothing = () => () => {};

/**
 * The current year in the browser, and none on the server.
 *
 * The landing page is prerendered once, at build time, so a year computed during render is the
 * build's year in the HTML and today's in the browser — from the first of January until the
 * next deploy, every visit would fail hydration and re-render the page. `useSyncExternalStore`
 * hydrates with the server snapshot (no year) and then renders the client's, which React
 * treats as an update rather than a mismatch.
 */
const useCurrentYear = () => useSyncExternalStore(
    subscribeToNothing,
    () => new Date().getFullYear(),
    () => null,
);

export const LandingFooter = () => {
    /** `undefined` while asking, `null` when the backend could not say. */
    const [version, setVersion] = useState<string | null | undefined>(undefined);
    const year = useCurrentYear();

    useEffect(() => {
        let cancelled = false;
        dbService.getVersion().then(v => { if (!cancelled) setVersion(v); });
        return () => { cancelled = true; };
    }, []);

    return (
        <footer className="border-t border-line bg-surface">
            <div className="mx-auto max-w-6xl px-6 pb-8 pt-14 sm:pt-16">
                <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
                    <div>
                        <Link href="/" className="inline-flex items-center gap-2.5">
                            <span className="brand-gradient flex h-9 w-9 items-center justify-center rounded-lg">
                                <LogoMark size={18} className="text-white" />
                            </span>
                            <span className="font-heading text-lg font-bold text-ink-900">SQL Visualizer</span>
                        </Link>
                        <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-500">
                            Turn a SQL dump, CSV or DBML file into an entity-relationship diagram
                            that is backed by a real database, and edit it on the canvas.
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                        {COLUMNS.map(column => (
                            <nav key={column.title} aria-label={column.title}>
                                <p className="text-sm font-semibold text-ink-900">{column.title}</p>
                                <ul className="mt-4 space-y-2.5">
                                    {column.links.map(link => (
                                        <li key={link.label}><FooterLink {...link} /></li>
                                    ))}
                                </ul>
                            </nav>
                        ))}
                    </div>
                </div>

                {/* The title block. A description list, because that is what it is: labels and
                    their values. Ruled with the canvas's hairline; two columns on a phone. */}
                <dl className="mt-14 grid grid-cols-2 overflow-hidden rounded-lg border border-line sm:grid-cols-4">
                    <Cell label="Project" className="col-span-2 border-b border-line sm:col-span-1 sm:border-b-0 sm:border-r">
                        SQL Visualizer
                    </Cell>
                    <Cell label="Made by" className="border-r border-line">
                        <a
                            href="https://github.com/Srivatsa-Nayak"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="transition-colors hover:text-brand-700"
                        >
                            Srivatsa Nayak
                        </a>
                    </Cell>
                    <Cell label="Version" className="border-line sm:border-r">
                        {version === undefined
                            ? <span className="inline-block h-3.5 w-14 animate-pulse rounded bg-ink-100 align-middle" aria-label="Loading version" />
                            : <span className="font-mono text-[13px]">{version ? `v${version}` : 'Unavailable'}</span>}
                    </Cell>
                    <Cell label="Copyright" className="col-span-2 border-t border-line sm:col-span-1 sm:border-t-0">
                        © {year}
                    </Cell>
                </dl>
            </div>
        </footer>
    );
};
