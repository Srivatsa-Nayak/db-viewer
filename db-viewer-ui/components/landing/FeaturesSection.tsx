"use client";

import React, { useCallback, useState } from 'react';
import { PlayCircle } from 'lucide-react';
import { Reveal } from './Reveal';
import { FEATURE_DEMOS, FeatureDemoId } from './FeatureDemos';
import { EngineBanner } from './EngineBanner';

/**
 * What the app does, shown rather than listed.
 *
 * This was a bento grid of nine cards, each with a still drawing. It read well and it argued
 * badly: for a tool whose entire pitch is that you can watch a schema change, a static tile
 * asks the reader to imagine the part that matters. The section is now a rail of features
 * beside one panel that plays the selected one — hover or focus a row and the panel shows that
 * action happening.
 *
 * The panel is sticky, so the demonstration stays in view while the rail is read. Below `lg`
 * there is no room for two columns, so each row carries its own demonstration underneath it
 * and the layout becomes an ordinary list.
 */

interface Feature {
    demo: FeatureDemoId;
    title: string;
    body: string;
}

/**
 * Six, each in one sentence. The rail used to carry ten features in paragraphs, plus three cards of
 * reassurance beneath; the panel beside it is what sells each one, so the words only have to
 * name it. Search, cell editing, per-file isolation and table notes are all still in the product
 * and in the docs — they were the least distinctive, not the least true.
 */
const FEATURES: Feature[] = [
    {
        demo: 'relationships',
        title: 'Relationships you can follow',
        body: 'Foreign keys are drawn as right-angled lines that route around tables, not through them.',
    },
    {
        demo: 'import',
        title: 'An import you check first',
        body: 'See the tables, types and sample values a file would create, and fix any guess before it runs.',
    },
    {
        demo: 'schemaEdit',
        title: 'Edit the schema live',
        body: 'Add, rename or retype columns on the canvas. Every change runs real DDL.',
    },
    {
        demo: 'safeDelete',
        title: 'Deletes that refuse to break things',
        body: 'Dropping a table that others still reference is refused, and the tables that depend on it are named.',
    },
    {
        demo: 'export',
        title: 'Export for databases and docs',
        body: 'SQL for the engine you choose, or Mermaid and DBML for a README or a ticket.',
    },
    {
        demo: 'share',
        title: 'Share a read-only link',
        body: 'Anyone with the link can explore the diagram, without an account.',
    },
];

export const FeaturesSection = () => {
    const [active, setActive] = useState<number>(0);

    // Hover is the primary gesture and focus is the keyboard equivalent; both simply select.
    // There is no click handler on purpose - a row is not a link, and making it one would
    // promise a destination that does not exist.
    const select = useCallback((index: number) => setActive(index), []);

    const ActiveDemo = FEATURE_DEMOS[FEATURES[active].demo];

    // No `overflow-hidden` on the section, deliberately: an ancestor with a clipped overflow
    // becomes the scroll container for anything `position: sticky` inside it, and since that
    // ancestor never scrolls, the demo panel stops sticking and scrolls away with the rail —
    // silently, because the CSS is still there and still ignored. Nothing here overflows anyway;
    // the only decorative blur lives inside the engine banner, which clips itself.
    return (
        <section id="features" className="scroll-mt-28 bg-[var(--surface-tint)] py-20 sm:py-28">
            <div className="mx-auto max-w-6xl px-6">

                <Reveal className="mb-12 grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-14">
                    <h2 className="font-heading text-3xl font-bold leading-[1.08] text-ink-900 sm:text-[2.6rem]">
                        Every edit is executed SQL.
                    </h2>
                    <p className="max-w-md leading-relaxed text-ink-600 lg:pb-1">
                        Your file is a real database, and every change runs against it. Hover a
                        feature to watch it happen.
                    </p>
                </Reveal>

                <Reveal className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-start lg:gap-16">
                    {/* The rail */}
                    <ul>
                        {FEATURES.map((feature, index) => {
                            const { title, body, demo } = feature;
                            const Demo = FEATURE_DEMOS[demo];
                            const isActive = index === active;

                            return (
                                <li key={title}>
                                    <button
                                        type="button"
                                        onMouseEnter={() => select(index)}
                                        onFocus={() => select(index)}
                                        onClick={() => select(index)}
                                        aria-pressed={isActive}
                                        className={`w-full border-l-2 py-3 pl-5 pr-2 text-left transition-colors ${
                                            isActive
                                                ? 'border-brand-600'
                                                : 'border-line hover:border-ink-300'
                                        }`}
                                    >
                                        <span className={`block font-semibold ${isActive ? 'text-ink-900' : 'text-ink-700'}`}>{title}</span>
                                        <span className="mt-1 block text-sm leading-relaxed text-ink-500">{body}</span>

                                        {/* Below lg the panel has nowhere to sit, so the selected
                                            row grows its own — and says so, because a touch screen
                                            has no hover to discover it with. Six scenes animating
                                            at once would be both noisy and wasteful, so only the
                                            selected one plays. */}
                                        <span className="lg:hidden">
                                            {isActive ? (
                                                <span className="mt-3 block h-[150px]">
                                                    <Demo />
                                                </span>
                                            ) : (
                                                <span className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-brand-700">
                                                    <PlayCircle size={13} /> See it
                                                </span>
                                            )}
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                    </ul>

                    {/* The panel. Sticky, so the demonstration stays put while the rail is read. */}
                    <div className="hidden lg:block lg:sticky lg:top-28">
                        <div className="overflow-hidden rounded-xl border border-line bg-surface p-3 shadow-glow-sm">
                            <div className="h-[240px]">
                                {/* Keyed on the feature so switching restarts the loop from its
                                    first frame rather than joining it half way through. */}
                                <ActiveDemo key={FEATURES[active].demo} />
                            </div>
                        </div>
                    </div>
                </Reveal>

                <EngineBanner />

            </div>
        </section>
    );
};
