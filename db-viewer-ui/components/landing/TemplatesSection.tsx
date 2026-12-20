"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { Loader2, AlertCircle, ArrowRight, Network } from 'lucide-react';
import { dbService, SchemaTemplate } from '@/services/api';
import { Reveal } from './Reveal';
import { TemplateDiagram } from './TemplateDiagram';
import { Modal, GhostButton, PrimaryButton } from '@/components/ui/Modal';

interface TemplatesSectionProps {
    /** Creates a workspace from the template and navigates to the editor. */
    onUse: (template: SchemaTemplate) => Promise<void> | void;
}

const ALL = 'All';

/** How many templates show before "Show all": two rows of three, enough to choose from. */
const INITIAL_SHOWN = 6;

/**
 * The template catalogue.
 *
 * Everything shown here - names, descriptions, categories, table lists, counts - comes from
 * `GET /templates`. This component only renders; adding a template is a backend-only change.
 */
export const TemplatesSection = ({ onUse }: TemplatesSectionProps) => {
    const [templates, setTemplates] = useState<SchemaTemplate[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [activeCategory, setActiveCategory] = useState(ALL);
    /** Only the unfiltered list is cut short; a category is already a short list. */
    const [showAll, setShowAll] = useState(false);
    const [isLoading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [busyId, setBusyId] = useState<string | null>(null);
    const [preview, setPreview] = useState<SchemaTemplate | null>(null);
    const [isPreviewLoading, setPreviewLoading] = useState(false);

    useEffect(() => {
        let cancelled = false;
        dbService.listTemplates()
            .then(({ templates, categories }) => {
                if (cancelled) return;
                setTemplates(templates);
                setCategories(categories);
            })
            .catch(() => {
                if (!cancelled) setError('Templates could not be loaded. Is the backend running?');
            })
            .finally(() => { if (!cancelled) setLoading(false); });
        return () => { cancelled = true; };
    }, []);

    const filtered = useMemo(
        () => activeCategory === ALL
            ? templates
            : templates.filter(t => t.category === activeCategory),
        [templates, activeCategory]
    );
    const isCut = activeCategory === ALL && !showAll && filtered.length > INITIAL_SHOWN;
    const visible = isCut ? filtered.slice(0, INITIAL_SHOWN) : filtered;

    const handleUse = async (template: SchemaTemplate) => {
        setBusyId(template.id);
        try {
            await onUse(template);
        } finally {
            setBusyId(null);
        }
    };

    const openPreview = async (template: SchemaTemplate) => {
        setPreview(template);
        // The catalogue listing carries only counts and table names; the drawn schema comes
        // from the detail endpoint, so it has to be fetched before there is a diagram to show.
        if (!template.schema) {
            setPreviewLoading(true);
            try {
                setPreview(await dbService.getTemplate(template.id));
            } catch {
                // Keep the dialog open — the diagram pane shows its own fallback.
            } finally {
                setPreviewLoading(false);
            }
        }
    };

    return (
        <section id="templates" className="scroll-mt-28 overflow-hidden border-t border-line bg-surface py-20 sm:py-28">
            <div className="mx-auto max-w-6xl px-6">

                <Reveal className="mb-10 grid gap-4 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-14">
                    <h2 className="font-heading text-3xl font-bold leading-[1.08] text-ink-900 sm:text-[2.6rem]">
                        Start from a real schema.
                    </h2>
                    <p className="max-w-md leading-relaxed text-ink-600 lg:pb-1">
                        Each one creates its tables, keys and a few sample rows. Open one and edit it
                        into what you need.
                    </p>
                </Reveal>

                {/* Category filter */}
                {categories.length > 0 && (
                    <div className="mb-8 flex flex-wrap gap-1">
                        {[ALL, ...categories].map(category => (
                            <button
                                key={category}
                                onClick={() => setActiveCategory(category)}
                                aria-pressed={activeCategory === category}
                                className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                                    activeCategory === category
                                        ? 'bg-ink-900 text-surface'
                                        : 'text-ink-500 hover:bg-ink-100 hover:text-ink-900'
                                }`}
                            >
                                {category}
                            </button>
                        ))}
                    </div>
                )}

                {isLoading && (
                    // Skeletons rather than a spinner: they reserve the real layout, so the
                    // section does not jump when the catalogue lands.
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
                        {Array.from({ length: INITIAL_SHOWN }).map((_, i) => (
                            <div key={i} className="rounded-xl border border-line bg-surface p-5">
                                <div className="mb-3 h-4 w-1/2 animate-pulse rounded bg-ink-100" />
                                <div className="mb-2 h-3 w-full animate-pulse rounded bg-ink-100" />
                                <div className="h-3 w-2/3 animate-pulse rounded bg-ink-100" />
                                <div className="mt-6 h-3 w-1/3 animate-pulse rounded bg-ink-100" />
                            </div>
                        ))}
                    </div>
                )}

                {error && !isLoading && (
                    <div className="mx-auto max-w-md flex items-start gap-2.5 p-4 tone-error rounded-lg text-sm">
                        <AlertCircle size={16} className="shrink-0 mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}

                {!isLoading && !error && (
                    <>
                        {/* A name, what it models, its size, and the two things you can do with
                            it. The table-name chips, relationship count and "Popular" badge it
                            used to carry are all one click away in the preview. */}
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {visible.map(template => (
                                <article
                                    key={template.id}
                                    className="flex flex-col rounded-xl border border-line bg-surface p-5 transition-colors hover:border-brand-300"
                                >
                                    <h3 className="font-semibold leading-snug text-ink-900">{template.name}</h3>
                                    <p className="mt-1.5 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-500">
                                        {template.description}
                                    </p>

                                    <div className="mt-5 flex items-center gap-4 text-sm">
                                        <span className="mr-auto text-xs tabular-nums text-ink-400">
                                            {template.tableCount} tables
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => openPreview(template)}
                                            className="font-medium text-ink-500 transition-colors hover:text-ink-900"
                                            aria-label={`Preview the ${template.name} diagram`}
                                        >
                                            Preview
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleUse(template)}
                                            disabled={busyId !== null}
                                            className="inline-flex items-center gap-1 font-semibold text-brand-700 transition-colors hover:text-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                                            aria-label={`Open the ${template.name} template`}
                                        >
                                            {busyId === template.id
                                                ? <><Loader2 size={13} className="animate-spin" /> Opening</>
                                                : <>Open <ArrowRight size={13} /></>}
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>

                        {isCut && (
                            <div className="mt-8">
                                <button
                                    type="button"
                                    onClick={() => setShowAll(true)}
                                    className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-700"
                                >
                                    Show all {filtered.length} templates
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>

            {/*
                Preview: the diagram, and only the diagram.

                It used to sit beside a pane of the template's raw SQL, which was the wrong
                thing to spend half a dialog on. Someone deciding between twelve templates is
                reading the shape of the schema, not its DDL — and anyone who does want the SQL
                can open the template and export it, where they get their own edits with it
                rather than the pristine original.
            */}
            {preview && (
                <Modal
                    isOpen
                    onClose={() => setPreview(null)}
                    size="full"
                    title={preview.name}
                    subtitle={`${preview.tableCount} tables · ${preview.relationshipCount} relationships · ${preview.category}`}
                    icon={<Network size={17} className="text-brand-600 shrink-0" />}
                    footer={
                        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 sm:gap-3">
                            <GhostButton onClick={() => setPreview(null)}>Close</GhostButton>
                            <PrimaryButton onClick={() => { const t = preview; setPreview(null); handleUse(t); }}>
                                Use template <ArrowRight size={14} />
                            </PrimaryButton>
                        </div>
                    }
                >
                    {/* A definite height, not just a minimum: TemplateDiagram measures its own
                        container to work out how far to scale the schema down, so a box that
                        sizes itself from its contents would leave it measuring zero. */}
                    <div className="h-[50vh] min-h-[320px] sm:min-h-[380px] flex flex-col">
                        {isPreviewLoading || !preview.schema ? (
                            <div className="flex flex-1 items-center justify-center gap-2 text-sm text-ink-400">
                                <Loader2 size={15} className="animate-spin" /> Building preview...
                            </div>
                        ) : (
                            <div className="flex-1 min-h-0">
                                <TemplateDiagram schema={preview.schema} />
                            </div>
                        )}
                    </div>
                </Modal>
            )}

        </section>
    );
};
