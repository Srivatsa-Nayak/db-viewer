"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
    ClipboardPaste, FileUp, Loader2, Plus, ShoppingBag, ChevronRight, Table2,
} from 'lucide-react';
import { dbService, SchemaTemplate } from '@/services/api';

/** How many templates the start screen lists before pointing at the full catalogue. */
const TEMPLATES_SHOWN = 6;

/** One card style for every way in, so the four read as a set. */
const CARD = "group flex h-full w-full items-start gap-3.5 rounded-lg border border-line bg-surface p-4 text-left shadow-glow-sm transition-colors hover:border-brand-300";

/**
 * What the editor shows with no file open: restoring the last session, or a start screen.
 *
 * It used to offer two buttons — the example and a blank file — while the four other ways to
 * begin (import a file, paste or link, a template, dropping a file on the window) sat behind the
 * File menu or on another page. An empty editor is the one moment every one of them is the
 * right next step, so they are all here, and the canvas behind them is the canvas the file will
 * open on.
 *
 * Templates are the backend's catalogue (`GET /templates`), never a list kept here. If it cannot
 * be read the section says so and the other four ways in still work.
 */
export const EmptyEditorState = ({
    isRestoring, isLoadingExample, isUploading, openingTemplateId,
    onLoadExample, onNewFile, onImportFile, onImportText, onOpenTemplate,
}: {
    isRestoring: boolean;
    isLoadingExample: boolean;
    isUploading: boolean;
    /** The template being opened right now, if any. */
    openingTemplateId: string | null;
    onLoadExample: () => void;
    onNewFile: () => void;
    onImportFile: (file: File) => void;
    onImportText: () => void;
    onOpenTemplate: (template: SchemaTemplate) => void;
}) => {
    const [templates, setTemplates] = useState<SchemaTemplate[] | null>(null);
    const [templatesFailed, setTemplatesFailed] = useState(false);
    const [isDragOver, setDragOver] = useState(false);

    useEffect(() => {
        if (isRestoring) return;
        let cancelled = false;
        dbService.listTemplates()
            .then(({ templates: all }) => {
                if (cancelled) return;
                // Featured first, then the catalogue's own order.
                setTemplates([...all].sort((a, b) => Number(b.featured) - Number(a.featured)));
            })
            .catch(() => { if (!cancelled) setTemplatesFailed(true); });
        return () => { cancelled = true; };
    }, [isRestoring]);

    if (isRestoring) {
        return (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-canvas text-ink-400">
                <Loader2 size={28} className="animate-spin text-brand-500" />
                <p className="text-sm text-ink-500">Restoring your files...</p>
            </div>
        );
    }

    const busy = isUploading || isLoadingExample || openingTemplateId !== null;

    const starts = [
        {
            key: 'paste',
            icon: ClipboardPaste,
            spin: false,
            title: 'Paste or link',
            body: 'SQL or DBML text, or a public GitHub gist or file.',
            onClick: onImportText,
        },
        {
            key: 'blank',
            icon: Plus,
            spin: false,
            title: 'Blank file',
            body: 'Name it, then build tables on the canvas.',
            onClick: onNewFile,
        },
        {
            key: 'example',
            icon: isLoadingExample ? Loader2 : ShoppingBag,
            spin: isLoadingExample,
            title: 'The example store',
            body: 'Eight related tables with sample rows, to look around in.',
            onClick: onLoadExample,
        },
    ];

    return (
        <div
            className={`relative flex-1 overflow-y-auto transition-colors ${isDragOver ? 'bg-brand-50' : 'bg-canvas'}`}
            onDragOver={(e) => {
                if (!e.dataTransfer.types.includes('Files')) return;
                e.preventDefault();
                e.dataTransfer.dropEffect = 'copy';
                setDragOver(true);
            }}
            onDragLeave={(e) => {
                // Leaving for a child is not leaving.
                if (!e.currentTarget.contains(e.relatedTarget as globalThis.Node | null)) setDragOver(false);
            }}
            onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file && !busy) onImportFile(file);
            }}
        >
            {/* The canvas's own dot grid, so the start screen is the surface the file will open on. */}
            <div aria-hidden className="empty-canvas-dots pointer-events-none absolute inset-0" />

            <div className="relative mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-16">
                <h2 className="text-xl font-semibold text-ink-900">Start a file</h2>
                <p className="mt-1 text-sm text-ink-500">
                    Every file gets a private database of its own. Nothing is created from an import
                    until you have previewed it.
                </p>

                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {/* A label around the file input rather than a button that clicks a hidden
                        one: no ref to reach for, and the input itself stays focusable (it is
                        visually hidden, not display:none), so the keyboard gets the native picker.
                        The value is cleared after each pick so the same file can be chosen twice. */}
                    <li>
                        <label
                            aria-disabled={busy}
                            className={`${CARD} cursor-pointer focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-200 ${
                                busy ? 'pointer-events-none opacity-60' : ''
                            }`}
                        >
                            <input
                                type="file"
                                className="sr-only"
                                accept=".csv, .sql, .dbml"
                                disabled={busy}
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = '';
                                    if (file) onImportFile(file);
                                }}
                            />
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-brand-600 text-white">
                                {isUploading
                                    ? <Loader2 size={17} className="animate-spin" />
                                    : <FileUp size={17} />}
                            </span>
                            <span className="min-w-0">
                                <span className="block text-sm font-semibold text-ink-900">Import a file</span>
                                <span className="mt-0.5 block text-[13px] leading-snug text-ink-500">
                                    A .sql dump, .csv or .dbml. You can also drop it anywhere here.
                                </span>
                            </span>
                        </label>
                    </li>
                    {starts.map(({ key, icon: Icon, spin, title, body, onClick }) => (
                        <li key={key}>
                            <button
                                type="button"
                                onClick={onClick}
                                disabled={busy}
                                className={`${CARD} disabled:cursor-default disabled:opacity-60`}
                            >
                                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-line bg-surface text-brand-600">
                                    <Icon size={17} className={spin ? 'animate-spin' : undefined} />
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-ink-900">{title}</span>
                                    <span className="mt-0.5 block text-[13px] leading-snug text-ink-500">{body}</span>
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>

                <div className="mt-10 flex items-baseline justify-between gap-4">
                    <h3 className="text-sm font-semibold text-ink-900">Or start from a template</h3>
                    <Link href="/#templates" className="shrink-0 text-[13px] font-medium text-brand-700 hover:underline">
                        Preview them all
                    </Link>
                </div>

                <div className="mt-3 overflow-hidden rounded-lg border border-line bg-surface shadow-glow-sm">
                    {templatesFailed ? (
                        <p className="px-4 py-5 text-sm text-ink-500">
                            The templates could not be loaded. The other ways in above still work.
                        </p>
                    ) : templates === null ? (
                        <ul aria-label="Loading templates" className="divide-y divide-line">
                            {Array.from({ length: 4 }, (_, i) => (
                                <li key={i} className="flex items-center gap-3 px-4 py-3.5">
                                    <span className="h-3 w-32 animate-pulse rounded bg-ink-100" />
                                    <span className="h-3 flex-1 animate-pulse rounded bg-ink-100" />
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <ul className="divide-y divide-line">
                            {templates.slice(0, TEMPLATES_SHOWN).map(template => {
                                const opening = openingTemplateId === template.id;
                                return (
                                    <li key={template.id}>
                                        <button
                                            type="button"
                                            onClick={() => onOpenTemplate(template)}
                                            disabled={busy}
                                            className="group flex w-full items-center gap-4 px-4 py-3 text-left transition-colors hover:bg-brand-50 disabled:cursor-default disabled:opacity-60"
                                        >
                                            <span className="min-w-0 flex-1">
                                                <span className="block text-sm font-medium text-ink-900">{template.name}</span>
                                                <span className="mt-0.5 block truncate text-[13px] text-ink-500">{template.description}</span>
                                            </span>
                                            <span className="hidden shrink-0 items-center gap-1 text-xs tabular-nums text-ink-400 sm:flex">
                                                <Table2 size={12} /> {template.tableCount} tables
                                            </span>
                                            {opening
                                                ? <Loader2 size={15} className="shrink-0 animate-spin text-brand-600" />
                                                : <ChevronRight size={15} className="shrink-0 text-ink-300 group-hover:text-brand-600" />}
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                </div>
            </div>

            {isDragOver && (
                <div aria-hidden className="pointer-events-none absolute inset-3 flex items-center justify-center rounded-xl border-2 border-dashed border-brand-400">
                    <span className="rounded-md bg-surface px-3 py-1.5 text-sm font-semibold text-brand-700 shadow-glow-sm">
                        Drop to import
                    </span>
                </div>
            )}
        </div>
    );
};
