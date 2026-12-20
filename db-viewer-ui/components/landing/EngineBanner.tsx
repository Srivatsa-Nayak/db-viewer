"use client";

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Reveal } from './Reveal';
import { ENGINES } from './DatabaseLogos';

/**
 * "Yes, yours is supported" — answered before it is asked.
 *
 * A developer evaluating a schema tool scans for their own engine's mark before reading a word
 * of copy, and not finding it is a reason to leave rather than a reason to look harder. So the
 * four engines get a banner of their own with their actual marks on it, rather than a line in a
 * feature card saying "multi-dialect support". Marks and names only: the per-engine detail lives
 * in the docs' support matrix, one link away, where it can be complete.
 *
 * The claim is deliberately two-directional, because that is what is actually implemented: a
 * dump written for any of these is detected and translated on the way in, and an export is
 * *rewritten* for whichever one you name on the way out. "Compatible with" would be vaguer and
 * would promise less.
 */
export const EngineBanner = () => (
    <Reveal className="mt-14">
        <div className="surface-card rounded-2xl border px-6 py-7 sm:px-8">
            <div className="flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
                <div className="max-w-lg">
                    <h3 className="text-xl font-bold tracking-tight text-ink-900">
                        Import from and export to the engine you use.
                    </h3>
                    <Link
                        href="/docs#dialects"
                        className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-600"
                    >
                        See exactly what is supported <ArrowRight size={14} />
                    </Link>
                </div>

                {/* The marks do the talking: an engineer scans for their own logo before reading
                    a word. Each keeps its brand colour, because recognition is the whole job, and
                    keeps its name as a caption — the SQL Server mark is drawn by hand (see
                    DatabaseLogos) and would be anonymous without one. */}
                <ul className="grid grid-cols-2 gap-x-6 gap-y-6 xs:grid-cols-4 lg:gap-x-10">
                    {ENGINES.map(({ id, name, colour, Logo }) => (
                        <li key={id} className="flex flex-col items-center gap-2">
                            <span
                                className="flex h-14 w-14 items-center justify-center rounded-xl"
                                style={{ backgroundColor: `${colour}1a`, color: colour }}
                            >
                                <Logo className="h-8 w-8" />
                            </span>
                            <span className="text-xs font-medium text-ink-600">{name}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    </Reveal>
);
