"use client";

import React, { useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { FileCode2, RotateCcw, MousePointer2 } from 'lucide-react';
import { DemoRelationship, DemoTable } from './DemoCanvas';
import { HeroDiagram } from './HeroDiagram';
import { LogoMark } from '@/components/ui/LogoMark';

/**
 * The hero: a .sql file becoming a diagram, then handing you the diagram.
 *
 * A developer tool has about three seconds to prove itself, and a paragraph describing
 * drag-and-drop spends all three asking to be believed. So the hero performs the product
 * instead — the script types itself out, the tables bloom in the order the file declares them,
 * the foreign keys draw themselves, and then the canvas is simply yours: the tables are
 * draggable, on the landing page, before any sign-up.
 *
 * The whole sequence is the first ten seconds of actually using the app, which is the only
 * honest demo. Everything is client-side; no upload and no workspace is involved.
 */

/**
 * React Flow is ~50KB that the landing page has no other use for, so it arrives after paint.
 * The placeholder is the old CSS mock-up at the same dimensions — the reader sees a schema
 * immediately and it is replaced by the live one, rather than a spinner sitting in the hero.
 */
const DemoCanvas = dynamic(() => import('./DemoCanvas').then(m => m.DemoCanvas), {
    ssr: false,
    loading: () => <HeroDiagram />,
});

/**
 * Six tables laid out the way the editor's Tidy layout would: a referenced table to the left of
 * everything that references it. A hero that showed four boxes in a square was a picture of a
 * diagram; this is the shape a real schema takes once its keys are read back.
 */
const TABLES: DemoTable[] = [
    {
        name: 'categories',
        position: { x: 0, y: 10 },
        columns: [
            { name: 'id', type: 'INT', pk: true },
            { name: 'name', type: 'VARCHAR' },
        ],
    },
    {
        name: 'customers',
        position: { x: 0, y: 170 },
        columns: [
            { name: 'id', type: 'INT', pk: true },
            { name: 'email', type: 'VARCHAR' },
            { name: 'city', type: 'VARCHAR' },
        ],
    },
    {
        name: 'products',
        position: { x: 270, y: 0 },
        columns: [
            { name: 'id', type: 'INT', pk: true },
            { name: 'category_id', type: 'INT', fk: true },
            { name: 'title', type: 'VARCHAR' },
            { name: 'price', type: 'DECIMAL' },
        ],
    },
    {
        name: 'orders',
        position: { x: 270, y: 180 },
        columns: [
            { name: 'id', type: 'INT', pk: true },
            { name: 'customer_id', type: 'INT', fk: true },
            { name: 'placed_on', type: 'DATE' },
        ],
    },
    {
        name: 'order_items',
        position: { x: 540, y: 40 },
        columns: [
            { name: 'id', type: 'INT', pk: true },
            { name: 'order_id', type: 'INT', fk: true },
            { name: 'product_id', type: 'INT', fk: true },
            { name: 'quantity', type: 'INT' },
        ],
    },
    {
        name: 'reviews',
        position: { x: 540, y: 210 },
        columns: [
            { name: 'id', type: 'INT', pk: true },
            { name: 'product_id', type: 'INT', fk: true },
            { name: 'customer_id', type: 'INT', fk: true },
            { name: 'rating', type: 'INT' },
        ],
    },
];

const RELATIONSHIPS: DemoRelationship[] = [
    { from: 'products', fromColumn: 'category_id', to: 'categories', toColumn: 'id' },
    { from: 'orders', fromColumn: 'customer_id', to: 'customers', toColumn: 'id' },
    { from: 'order_items', fromColumn: 'order_id', to: 'orders', toColumn: 'id' },
    { from: 'order_items', fromColumn: 'product_id', to: 'products', toColumn: 'id' },
    { from: 'reviews', fromColumn: 'product_id', to: 'products', toColumn: 'id' },
    { from: 'reviews', fromColumn: 'customer_id', to: 'customers', toColumn: 'id' },
];

/** The script, as the reader watches it arrive. Kept short enough to read in the time it plays. */
const SQL_LINES = [
    'CREATE TABLE customers (',
    '  id    INT PRIMARY KEY,',
    '  email VARCHAR(255)',
    ');',
    'CREATE TABLE orders (',
    '  id          INT PRIMARY KEY,',
    '  customer_id INT REFERENCES customers(id)',
    ');',
];

/** Milliseconds between each line of the script appearing. */
const LINE_STEP = 110;
/** When the script has been read and the canvas takes over. */
const SCRIPT_HOLD = SQL_LINES.length * LINE_STEP + 480;
/** Stagger between tables blooming, and when the edges start drawing. */
const BLOOM_STEP = 150;
const EDGE_DELAY = SCRIPT_HOLD + TABLES.length * BLOOM_STEP;

export const HeroCanvas = () => {
    /**
     * Bumping this remounts the canvas, which restarts every CSS animation inside it.
     *
     * Replaying by toggling classes means chasing animation state across a dozen elements;
     * remounting is one line and cannot get out of step with itself.
     */
    const [run, setRun] = useState(0);
    /**
     * Where the sequence has got to. One value rather than two booleans, and advanced only by
     * the timers below — an effect that opened by setting state back to the start would be a
     * cascading render, and the reset belongs to the event that asked for it anyway.
     */
    const [phase, setPhase] = useState<'script' | 'bloom' | 'ready'>('script');

    useEffect(() => {
        const hide = window.setTimeout(() => setPhase('bloom'), SCRIPT_HOLD);
        const done = window.setTimeout(() => setPhase('ready'), EDGE_DELAY + 1100);
        return () => {
            window.clearTimeout(hide);
            window.clearTimeout(done);
        };
    }, [run]);

    const replay = useCallback(() => {
        setPhase('script');
        setRun(value => value + 1);
    }, []);

    return (
        <div className="relative">
            {/* The frame is the editor's own shell at a glance — app bar, file rail, canvas — so
                the hero reads as the product rather than as an illustration of it. Only the
                canvas is live; the chrome around it is static, and says nothing it cannot do. */}
            <div className="overflow-hidden rounded-xl border border-line bg-surface shadow-glow-lg">
                <div className="flex h-10 items-center gap-1.5 border-b border-line bg-surface px-3">
                    <span className="brand-gradient flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px]">
                        <LogoMark size={11} className="text-white" />
                    </span>
                    <span className="select-none text-ink-300" aria-hidden="true">/</span>
                    <FileCode2 size={12} className="shrink-0 text-ink-400" />
                    <span className="truncate font-mono text-[11.5px] text-ink-800">example-store.sql</span>
                    <span aria-hidden className="ml-4 hidden items-center gap-4 text-[11px] text-ink-500 md:flex">
                        <span>File</span>
                        <span>Share</span>
                    </span>
                    <span className="ml-auto flex shrink-0 items-center gap-1.5 whitespace-nowrap pl-2 text-[10.5px] text-ink-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        read from a live database
                    </span>
                </div>

                <div className="flex">
                    {/* The explorer, as it lists this file. Desktop only: on a phone it would
                        take a third of a canvas that is already small. */}
                    <aside aria-hidden className="hidden w-44 shrink-0 border-r border-line bg-surface md:block">
                        <p className="px-3 pb-1.5 pt-3 text-[11px] font-semibold text-ink-700">Tables</p>
                        <ul className="px-1.5">
                            {TABLES.map(table => (
                                <li
                                    key={table.name}
                                    className="flex items-center justify-between rounded-md px-1.5 py-1 font-mono text-[10.5px] text-ink-600"
                                >
                                    <span className="truncate">{table.name}</span>
                                    <span className="tabular-nums text-ink-400">{table.columns.length}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-3 border-t border-line px-3 pt-2.5 text-[10.5px] leading-snug text-ink-400">
                            6 tables, 6 foreign keys
                        </p>
                    </aside>

                    <div className="demo-canvas relative h-[320px] min-w-0 flex-1 sm:h-[400px] lg:h-[440px]">
                        <DemoCanvas
                            key={run}
                            tables={TABLES}
                            relationships={RELATIONSHIPS}
                            bloomStep={BLOOM_STEP}
                            edgeDelay={EDGE_DELAY}
                            className="h-full w-full"
                            ariaLabel="An example schema: categories, customers, products, orders, order items and reviews, with the foreign keys between them"
                        />

                        {/* The script, laid over the canvas it is about to become. Pointer-events off
                            so it never stands between the reader and a table. */}
                        <div
                            aria-hidden
                            className={`pointer-events-none absolute inset-0 flex items-center justify-center p-4 transition-opacity duration-500 ${
                                phase === 'script' ? 'opacity-100' : 'opacity-0'
                            }`}
                        >
                            <pre className="max-w-full overflow-hidden rounded-lg border border-line bg-surface/95 px-4 py-3 text-[11px] leading-[1.6] shadow-glow-md backdrop-blur-sm sm:text-[12px]">
                                {/* Keyed by position: the script legitimately contains the same line
                                    twice (`);` closes both tables), and keying by content silently
                                    drops the duplicate. */}
                                {SQL_LINES.map((line, index) => (
                                    <span
                                        key={index}
                                        className="hero-label block whitespace-pre font-mono text-ink-700"
                                        style={{ animationDelay: `${index * LINE_STEP}ms` }}
                                    >
                                        {line}
                                    </span>
                                ))}
                            </pre>
                        </div>

                        {/* Only once the diagram has settled, and only then: an invitation to touch it
                            while it is still assembling would be an invitation to interrupt it. */}
                        <div
                            className={`pointer-events-none absolute inset-x-0 bottom-3 flex justify-center transition-opacity duration-500 ${
                                phase === 'ready' ? 'opacity-100' : 'opacity-0'
                            }`}
                        >
                            <span className="flex items-center gap-1.5 rounded-full border border-line bg-surface/90 px-3 py-1 text-[11px] font-medium text-ink-600 shadow-sm backdrop-blur-sm">
                                <MousePointer2 size={11} className="text-brand-600" />
                                Drag a table. This canvas is real.
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={replay}
                            className="absolute right-3 top-3 flex items-center gap-1.5 rounded-md border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-600 shadow-sm transition-colors hover:border-brand-300 hover:text-brand-700"
                        >
                            <RotateCcw size={11} /> Replay
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
