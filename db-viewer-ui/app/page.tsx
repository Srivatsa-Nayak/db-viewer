"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { KeyRound, Lock, Trash2 } from "lucide-react";

import dynamic from "next/dynamic";

import { LandingNav } from "@/components/landing/LandingNav";
import { HeroCanvas } from "@/components/landing/HeroCanvas";
import { FeaturesSection } from "@/components/landing/FeaturesSection";
import { TemplatesSection } from "@/components/landing/TemplatesSection";
import { Reveal } from "@/components/landing/Reveal";
import { LandingFooter } from "@/components/landing/LandingFooter";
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
                                Import a CSV, SQL dump or DBML file. It becomes a real database,
                                drawn as a diagram, and every change on the canvas runs against it.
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
                        Answered directly under the product, in a line rather than a block. */}
                    <ul className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-ink-600">
                        {[
                            { icon: KeyRound, text: 'Never asks for a connection string' },
                            { icon: Lock, text: 'Each file is its own private database' },
                            { icon: Trash2, text: 'Delete a file and its data is gone' },
                        ].map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-2">
                                <Icon size={15} className="shrink-0 text-brand-600" />
                                {text}
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <FeaturesSection />

            <TemplatesSection onUse={handleUseTemplate} />

            {/* ── Closing call to action ───────────────────────────────────────── */}
            {/* Back on the drafting sheet the page opened on, with the same two ways in as the
                hero and nothing else. */}
            <section className="drafting-ground border-t border-line py-24 sm:py-32">
                <Reveal className="mx-auto max-w-6xl px-6">
                    <h2 className="max-w-2xl font-heading text-4xl font-bold leading-[1.05] text-ink-900 sm:text-5xl">
                        Open a file and start looking around.
                    </h2>
                    <p className="mt-5 max-w-lg leading-relaxed text-ink-600">
                        Free without an account. You only need one to export, share a link, run SQL
                        or ask the assistant.
                    </p>
                    <div className="mt-8 flex flex-wrap items-center gap-3">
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
                </Reveal>
            </section>

            <LandingFooter />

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
