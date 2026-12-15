"use client";

import React from 'react';
import { Reveal } from './Reveal';

/**
 * The import pipeline, as the three things that actually happen to a file.
 *
 * Numbered because it is a genuine sequence: each step needs the one before it. The steps sit on
 * one line joined like a relationship on the canvas — a key on the left of each, a line between —
 * which says "this leads to that" in the diagram's own vocabulary rather than with chevrons.
 *
 * There is no picture here any more. The hero is the editor, live, a scroll above; a second,
 * larger still of the same editor directly beneath it said nothing the first had not.
 */

const STEPS = [
    {
        title: 'Drop in your file',
        body: 'A .csv, a .dbml or a .sql dump, phpMyAdmin exports included. Nothing is created until you have seen what would be.',
    },
    {
        title: 'Tables are created for real',
        body: 'Every statement runs against a private database of its own. Types come from the schema, and you can correct any guess first.',
    },
    {
        title: 'Relationships are read back',
        body: 'Foreign keys are queried from the live database and drawn as lines between columns. What you see is what is there.',
    },
];

export const HowItWorks = () => (
    <section className="border-b border-line bg-surface py-20 sm:py-28">
        <div className="mx-auto max-w-6xl px-6">
            <Reveal className="grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-14">
                <h2 className="font-heading text-3xl font-bold leading-[1.08] text-ink-900 sm:text-[2.6rem]">
                    No import wizard, no mapping screen.
                </h2>
                <p className="max-w-md leading-relaxed text-ink-600 lg:pb-1">
                    Your file becomes a database, and the diagram is read back out of it. That is the
                    whole pipeline.
                </p>
            </Reveal>

            <Reveal delay={80}>
                <ol className="relative mt-14 grid gap-10 sm:grid-cols-3 sm:gap-8">
                    {/* The relationship line the steps hang from, from the first number to the
                        last: two column widths plus the two 2rem gaps. Desktop only: stacked
                        steps are already a sequence by their order. */}
                    <span
                        aria-hidden
                        className="absolute left-[14px] top-[14px] hidden h-px w-[calc((100%-4rem)*2/3+4rem)] bg-edge sm:block"
                    />
                    {STEPS.map((step, i) => (
                        <li key={step.title} className="relative">
                            <span className="relative flex h-7 w-7 items-center justify-center rounded-md border border-line bg-surface font-mono text-xs font-semibold text-brand-700 shadow-glow-sm">
                                {i + 1}
                            </span>
                            <h3 className="mt-5 font-semibold text-ink-900">{step.title}</h3>
                            <p className="mt-2 text-sm leading-relaxed text-ink-500">{step.body}</p>
                        </li>
                    ))}
                </ol>
            </Reveal>
        </div>
    </section>
);
