"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowRight, Database, Github, Mail, Upload, LayoutTemplate, KeyRound, Lock, Trash2,
} from "lucide-react";

import dynamic from "next/dynamic";

import { LandingNav } from "@/components/landing/LandingNav";
import { HeroCanvas } from "@/components/landing/HeroCanvas";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { TemplatesSection } from "@/components/landing/TemplatesSection";
import { Reveal } from "@/components/landing/Reveal";
import { Notice } from "@/components/modal/NoticeModal";
import {
    authService, dbService, setActiveWorkspace, AuthUser, SchemaTemplate,
} from "@/services/api";
import { clearSession, loadSession, saveSession } from "@/services/sessionStorage";
import { newWorkspaceId } from "@/services/workspaceId";
import { errorMessage } from '@/services/errors';

// Neither dialog is on the path to first paint, so neither belongs in the landing bundle.
const AuthModal = dynamic(() => import("@/components/modal/AuthModal").then(m => m.AuthModal), { ssr: false });
const NoticeModal = dynamic(() => import("@/components/modal/NoticeModal").then(m => m.NoticeModal), { ssr: false });
const ProfileModal = dynamic(() => import("@/components/modal/ProfileModal").then(m => m.ProfileModal), { ssr: false });

export default function LandingPage() {
    const router = useRouter();

    const [user, setUser] = useState<AuthUser | null>(null);
    const [isAuthOpen, setAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState<"login" | "signup">("signup");
    const [isProfileOpen, setProfileOpen] = useState(false);
    const [notice, setNotice] = useState<Notice>({
        isOpen: false, severity: "error", title: "", message: "",
    });

    // Resolve the stored token, so someone who is already signed in sees that in the nav.
    useEffect(() => {
        let cancelled = false;
        authService.me().then(u => { if (!cancelled) setUser(u); });
        return () => { cancelled = true; };
    }, []);

    /** Whatever file was active before, so a failed template does not strand the client. */
    const existingActiveId = () => loadSession()?.activeWorkspaceId ?? null;

    /**
     * Creates a workspace, fills it from the template, and hands off to the editor.
     *
     * The handoff is the session file that `/app` already restores from on mount, so no
     * special-case wiring is needed on the other side: it finds the workspace, confirms it
     * exists via GET /workspaces, and reads the schema back like any other open file.
     */
    const handleUseTemplate = useCallback(async (template: SchemaTemplate) => {
        const workspaceId = newWorkspaceId();
        // Bind before applying, so the tables land in the new workspace rather than in
        // whatever the client was last pointed at.
        setActiveWorkspace(workspaceId);

        try {
            await dbService.applyTemplate(template.id);
            // Server-side name, so the file is still listed after a sign-out — localStorage
            // below only carries it as far as the next page load.
            await dbService.setWorkspaceName(`${template.id}.sql`);

            const existing = loadSession();
            saveSession({
                version: 1,
                activeWorkspaceId: workspaceId,
                workspaces: [
                    ...(existing?.workspaces ?? []),
                    { id: workspaceId, name: `${template.id}.sql`, isImported: false, positions: {} },
                ],
            });

            router.push("/app");
        } catch (err: unknown) {
            setActiveWorkspace(existingActiveId());
            const message = errorMessage(err);
            setNotice({
                isOpen: true,
                severity: "error",
                title: "Could not open that template",
                message: message
                    || `"${template.name}" could not be created. Check that the backend is running.`,
            });
        }
    }, [router]);

    /** The open-files list belongs to the account being left, so it goes with it. */
    const handleSignOut = () => {
        authService.logout();
        setUser(null);
        clearSession();
    };

    const openAuth = (mode: "login" | "signup") => {
        setAuthMode(mode);
        setAuthOpen(true);
    };

    return (
        <div className="min-h-screen bg-surface text-ink-800">
            <LandingNav
                user={user}
                onLogin={() => openAuth("login")}
                onSignup={() => openAuth("signup")}
                onSignOut={handleSignOut}
                onEditProfile={() => setProfileOpen(true)}
            />

            {/* ── Hero ─────────────────────────────────────────────────────────── */}
            {/* Drawn on the editor's own canvas rather than a marketing wash: the page is a sheet
                of the drafting table, and the one thing on it that moves is the diagram. */}
            <section className="drafting-ground pt-32 pb-16 sm:pt-40 sm:pb-20">
                <div className="mx-auto max-w-6xl px-6">
                    {/* `hero-in`, not `<Reveal>`: a Reveal stays hidden until React has hydrated
                        and an IntersectionObserver has fired, which on a phone left the headline
                        invisible for about two seconds. This is on screen at load, so it animates
                        in from the server's HTML with CSS alone. One entrance for the block, not a
                        staggered cascade per line. */}
                    <div className="hero-in grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:items-end lg:gap-14">
                        <h1 className="font-heading text-[2.6rem] font-bold leading-[1.02] text-ink-900 sm:text-6xl lg:text-[4.4rem]">
                            Turn a .sql file into a diagram you can edit.
                        </h1>

                        <div className="lg:pb-2">
                            <p className="max-w-md text-[17px] leading-relaxed text-ink-600">
                                Import a CSV, a SQL dump or a DBML file. It becomes a real database,
                                drawn as an entity-relationship diagram. Change a column on the
                                canvas and the database changes with it.
                            </p>

                            <div className="mt-7 flex flex-wrap items-center gap-3">
                                <Link
                                    href="/app"
                                    className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-glow-sm transition-colors hover:bg-brand-700"
                                >
                                    Open the editor
                                </Link>
                                <a
                                    href="#templates"
                                    className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface px-5 py-3 text-sm font-semibold text-ink-700 transition-colors hover:border-brand-300 hover:text-brand-700"
                                >
                                    Start from a template
                                </a>
                            </div>
                            <p className="mt-4 text-sm text-ink-500">
                                No account needed to import, edit or explore.
                            </p>
                        </div>
                    </div>

                    <div className="mt-12 sm:mt-14">
                        <HeroCanvas />
                    </div>

                    {/* The objection a database tool has to answer before anything else, and it
                        is not "does it work" — it is "what are you asking for access to".
                        Answered directly under the product rather than buried in a security page,
                        because an engineer who has not had it answered does not scroll. */}
                    <ul className="mt-10 grid gap-6 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-line">
                        {[
                            {
                                icon: KeyRound,
                                title: 'No credentials',
                                body: 'You hand it a file, never a connection string. It never reaches your database.',
                            },
                            {
                                icon: Lock,
                                title: 'Isolated per file',
                                body: 'Each file gets a private database of its own. Other sessions are refused it.',
                            },
                            {
                                icon: Trash2,
                                title: 'Gone when you say',
                                body: 'One click deletes a file and its database outright. Nothing is kept back.',
                            },
                        ].map(({ icon: Icon, title, body }) => (
                            <li key={title} className="flex gap-3 sm:px-6 sm:first:pl-0 sm:last:pr-0">
                                <Icon size={16} className="mt-0.5 shrink-0 text-brand-600" />
                                <span className="min-w-0">
                                    <span className="block text-sm font-semibold text-ink-900">{title}</span>
                                    <span className="mt-1 block text-sm leading-snug text-ink-500">{body}</span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <HowItWorks />

            <FeaturesSection />

            <TemplatesSection onUse={handleUseTemplate} />

            {/* ── Closing call to action ───────────────────────────────────────── */}
            {/* Back on the drafting sheet the page opened on, so the last thing read is the same
                ground as the first. Two ways in, named for what they do. */}
            <section className="drafting-ground border-t border-line px-6 py-20 sm:py-28">
                <Reveal className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:items-center lg:gap-16">
                    <div>
                        <h2 className="font-heading text-4xl font-bold leading-[1.05] text-ink-900 sm:text-5xl">
                            Open a file and start looking around.
                        </h2>
                        <p className="mt-5 max-w-lg leading-relaxed text-ink-600">
                            Nothing to install and no connection string. Importing, editing and
                            exploring are free without an account; you only need one to export,
                            share a link, run SQL or ask the assistant.
                        </p>
                    </div>

                    <div className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface shadow-glow-md">
                        <Link
                            href="/app"
                            className="group flex items-center gap-4 p-5 transition-colors hover:bg-brand-50"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-white">
                                <Upload size={18} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block font-semibold text-ink-900">Import your own file</span>
                                <span className="mt-0.5 block text-sm text-ink-500">
                                    A .sql dump, a .csv or a .dbml file.
                                </span>
                            </span>
                            <ArrowRight size={17} className="shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
                        </Link>
                        <a
                            href="#templates"
                            className="group flex items-center gap-4 p-5 transition-colors hover:bg-brand-50"
                        >
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-brand-600">
                                <LayoutTemplate size={18} />
                            </span>
                            <span className="min-w-0 flex-1">
                                <span className="block font-semibold text-ink-900">Start from a template</span>
                                <span className="mt-0.5 block text-sm text-ink-500">
                                    Ready-made schemas, with sample rows.
                                </span>
                            </span>
                            <ArrowRight size={17} className="shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-600" />
                        </a>
                    </div>
                </Reveal>
            </section>

            {/* ── Footer ───────────────────────────────────────────────────────── */}
            <footer className="border-t border-line bg-surface">
                <div className="mx-auto grid max-w-6xl gap-10 px-6 py-12 sm:grid-cols-[minmax(0,1.4fr)_repeat(2,minmax(0,1fr))]">
                    <div>
                        <div className="flex items-center gap-2.5">
                            <span className="brand-gradient flex h-8 w-8 items-center justify-center rounded-lg">
                                <Database size={16} className="text-white" />
                            </span>
                            <span className="text-sm font-semibold text-ink-900">SQL Visualizer</span>
                        </div>
                        <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-500">
                            Schema diagrams read from a real database, for MySQL, MariaDB,
                            PostgreSQL and SQL Server dumps.
                        </p>
                    </div>

                    <nav aria-label="Product">
                        <p className="text-sm font-semibold text-ink-900">Product</p>
                        <ul className="mt-3 space-y-2 text-sm text-ink-500">
                            <li><Link href="/app" className="transition-colors hover:text-ink-900">Editor</Link></li>
                            <li><a href="#features" className="transition-colors hover:text-ink-900">Features</a></li>
                            <li><a href="#templates" className="transition-colors hover:text-ink-900">Templates</a></li>
                        </ul>
                    </nav>

                    <nav aria-label="Resources">
                        <p className="text-sm font-semibold text-ink-900">Resources</p>
                        <ul className="mt-3 space-y-2 text-sm text-ink-500">
                            <li><Link href="/docs" className="transition-colors hover:text-ink-900">Docs</Link></li>
                            <li>
                                <a
                                    href="https://github.com/Srivatsa-Nayak"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 transition-colors hover:text-ink-900"
                                >
                                    <Github size={14} /> GitHub
                                </a>
                            </li>
                            <li>
                                <a
                                    href="mailto:nayaksrivatsa15@gmail.com"
                                    className="inline-flex items-center gap-1.5 transition-colors hover:text-ink-900"
                                >
                                    <Mail size={14} /> Contact
                                </a>
                            </li>
                        </ul>
                    </nav>
                </div>
            </footer>

            {isAuthOpen && (
                <AuthModal
                    isOpen
                    initialMode={authMode}
                    onClose={() => setAuthOpen(false)}
                    onSignedIn={setUser}
                />
            )}

            {notice.isOpen && (
                <NoticeModal notice={notice} onClose={() => setNotice(n => ({ ...n, isOpen: false }))} />
            )}

            {isProfileOpen && user && (
                <ProfileModal
                    isOpen
                    user={user}
                    onClose={() => setProfileOpen(false)}
                    onUpdated={setUser}
                />
            )}
        </div>
    );
}
