"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import Link from "next/link";
import axios from "axios";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, CalendarDays, ChevronRight, ClipboardList, ExternalLink, Loader2, PlayCircle, Video, X } from "lucide-react";
import { FormatDate } from "@/utility/FormatDate";
import SessionCard from "@/app/components/SessionCard";
import { EmptyState, ErrorState, Pill, Skeleton, SegmentedTabs } from "@/app/components/fints/index";

const SKIP = new Set(['and', '&', 'the', 'of', 'in', 'for', 'a', 'an', 'to', 'with', 'simulation', 'training', 'next-generation', 'expert'])
const getInitials = (title) => (title ?? '').split(/[\s\-]+/).filter(w => w && !SKIP.has(w.toLowerCase())).slice(0, 3).map(w => w[0].toUpperCase()).join('')

const YT_PARAMS = 'rel=0&modestbranding=1&iv_load_policy=3&color=white&showinfo=0';

function toEmbedUrl(url) {
    if (!url) return null;
    try {
        const u = new URL(url);
        if ((u.hostname === 'www.youtube.com' || u.hostname === 'youtube.com') && u.pathname === '/watch') {
            const v = u.searchParams.get('v');
            if (v) return `https://www.youtube.com/embed/${v}?${YT_PARAMS}`;
        }
        if (u.hostname === 'youtu.be') {
            const v = u.pathname.slice(1);
            if (v) return `https://www.youtube.com/embed/${v}?${YT_PARAMS}`;
        }
        // Already embed or other provider — return as-is
        return url;
    } catch {
        return url;
    }
}

const CourseSkeleton = () => (
    <div className="space-y-5" aria-busy="true">
        <Skeleton className="h-56 rounded-3xl" />
        <Skeleton className="h-11 max-w-xs rounded-full" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map(i => <Skeleton key={i} className="h-44" />)}
        </div>
    </div>
)

const BatchPage = () => {
    const { batchId } = useParams();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { data: session, status: authStatus } = useSession();
    const urlEnrollmentId = searchParams.get("enrollmentId");

    const [batch, setBatch] = useState(null);
    const [enrollment, setEnrollment] = useState(null);
    const [enrollmentId, setEnrollmentId] = useState(urlEnrollmentId);
    const [isLoading, setIsLoading] = useState(true);
    const [failed, setFailed] = useState(false);
    const [activeTab, setActiveTab] = useState("sessions");
    const [mockLoading, setMockLoading] = useState(null);
    const [selectedSession, setSelectedSession] = useState(null);
    const [retakeDialog, setRetakeDialog] = useState(null); // { mock, existingTestId }

    const load = useCallback(async (signal) => {
        try {
            // Always fetch batch; also fetch user data to resolve enrollment if not in URL
            const requests = [
                axios.get(`/api/batch/${batchId}`, { signal }),
                session?.user?.id ? axios.get(`/api/user/${session.user.id}`, { signal }) : Promise.resolve(null),
            ];
            const [batchRes, userRes] = await Promise.all(requests);
            setBatch(batchRes.data);

            // Find this user's enrollment for the current batch
            const userEnrollments = userRes?.data?.enrollments ?? [];
            const matched = userEnrollments.find(e => {
                const eBatchId = e.batch?._id?.toString() ?? e.batch?.toString();
                return eBatchId === batchId;
            });

            if (matched) {
                const resolvedId = matched._id?.toString() ?? matched.toString();
                setEnrollmentId(resolvedId);
                // Fetch full enrollment doc (has mocks populated)
                const enrollRes = await axios.get(`/api/enrollment/${resolvedId}`, { signal });
                setEnrollment(enrollRes.data);
            } else if (urlEnrollmentId) {
                const enrollRes = await axios.get(`/api/enrollment/${urlEnrollmentId}`, { signal });
                setEnrollment(enrollRes.data);
            }

            setFailed(false);
        } catch (err) {
            if (axios.isCancel(err)) return;
            setFailed(true);
            toast.error(err?.message);
        } finally {
            if (!signal?.aborted) setIsLoading(false);
        }
    }, [batchId, session?.user?.id]);

    useEffect(() => {
        if (authStatus === 'loading') return;
        const c = new AbortController();
        load(c.signal);
        return () => c.abort();
    }, [load, authStatus]);

    const handleMockClick = async (mock) => {
        if (mockLoading) return;
        if (mock.status === "Locked") {
            toast.error("This mock test is locked.");
            return;
        }
        if (!enrollmentId) {
            toast.error("Enrollment not found.");
            return;
        }
        setMockLoading(mock._id);

        // Find existing test for this enrollment in mock.results
        const enrollmentMockIds = (enrollment?.mocks ?? []).map(m => m._id?.toString() ?? m.toString());
        const mockResultIds = (mock.results ?? []).map(r => r._id?.toString() ?? r.toString());
        const existingTestId = mockResultIds.find(id => enrollmentMockIds.includes(id));

        if (existingTestId) {
            try {
                const { data: testData } = await axios.get(`/api/assessment/${existingTestId}`);
                const isCompleted = testData.status === 'Completed' && testData.answers?.length > 0;
                if (isCompleted && mock.allowRetake) {
                    setRetakeDialog({ mock, existingTestId, takes: testData.takes ?? 0 });
                    setMockLoading(null);
                    return;
                }
                router.push(`/mock-test?mockId=${existingTestId}${isCompleted ? '&review=true' : ''}`);
            } catch {
                router.push(`/mock-test?mockId=${existingTestId}`);
            } finally {
                setMockLoading(null);
            }
            return;
        }

        // Create new test
        try {
            const { data } = await axios.post("/api/assessment", {
                quizId: mock.quiz?._id ?? mock.quiz,
                enrollmentId,
                batchId,
                id: mock.id,
            });
            router.push(`/mock-test?mockId=${data.testId}`);
        } catch (err) {
            toast.error(err?.response?.data?.error ?? err?.message ?? "Failed to start mock test.");
        } finally {
            setMockLoading(null);
        }
    };

    const sessions = batch?.sessions ?? [];
    const mocks = batch?.mocks?.filter(m => !m.hide) ?? [];
    const courseTitle = batch?.course?.title ?? '';
    const initials = getInitials(courseTitle);

    const tabs = [
        { value: "sessions", label: "Sessions", icon: PlayCircle, count: sessions.length },
        { value: "mocks",    label: "Mock Tests", icon: ClipboardList, count: mocks.length },
    ];

    if (isLoading) return <CourseSkeleton />;

    if (failed || !batch) {
        return (
            <ErrorState
                title="Couldn't load your course"
                onRetry={() => load(new AbortController().signal)}
                action={
                    <button onClick={() => router.push('/dashboard')} className="inline-flex items-center gap-2 rounded-lg border border-border bg-foreground/[0.04] px-5 py-2.5 text-sm font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground">
                        Back to dashboard
                    </button>
                }
            />
        );
    }

    const batchName = batch?.title?.split("-")?.[1]?.trim() || batch?.title || "Training Batch";

    const handleRetake = async () => {
        if (!retakeDialog) return;
        const { existingTestId } = retakeDialog;
        setRetakeDialog(null);
        try {
            setMockLoading(existingTestId);
            const { data } = await axios.put(`/api/assessment/${existingTestId}`, { answers: [], status: 'Pending' });
            if (data.error) { toast.error(data.error); return; }
            router.push(`/mock-test?mockId=${existingTestId}`);
        } catch (err) {
            toast.error(err?.response?.data?.error ?? "Failed to start retake.");
        } finally {
            setMockLoading(null);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="space-y-6"
        >
            {/* Retake dialog */}
            {retakeDialog && (() => {
                const attemptsLeft = 5 - (retakeDialog.takes ?? 0);
                return (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setRetakeDialog(null)}>
                    <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-xl" onClick={e => e.stopPropagation()}>
                        <h3 className="mb-1 text-base font-semibold">Mock Test</h3>
                        <p className="mb-1 text-sm text-muted-foreground">You have already attempted this mock. What would you like to do?</p>
                        <p className="mb-5 text-xs text-muted-foreground/60">{attemptsLeft > 0 ? `${attemptsLeft} retake${attemptsLeft === 1 ? '' : 's'} remaining` : 'No retakes remaining'}</p>
                        <div className="flex gap-3">
                            <button
                                onClick={() => { setRetakeDialog(null); router.push(`/mock-test?mockId=${retakeDialog.existingTestId}&review=true`); }}
                                className="flex-1 rounded-xl border border-border bg-foreground/[0.04] py-2.5 text-sm font-medium hover:bg-foreground/[0.08] transition-colors"
                            >Review</button>
                            <button
                                onClick={handleRetake}
                                disabled={attemptsLeft <= 0}
                                className="flex-1 rounded-xl bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                            >Retake</button>
                        </div>
                    </div>
                </div>
                );
            })()}
            {/* breadcrumb */}
            <nav aria-label="Breadcrumb" className="mb-2">
                <ol className="inline-flex items-center gap-1 rounded-full border border-border bg-foreground/[0.04] py-1.5 pl-4 pr-3 text-xs backdrop-blur">
                    <li><Link href="/dashboard" className="text-muted-foreground transition hover:text-foreground">Dashboard</Link></li>
                    <ChevronRight size={14} className="text-foreground/20" />
                    <li aria-current="page" className="flex items-center gap-2 pr-1 font-medium text-foreground">
                        <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" />
                        {batchName}
                    </li>
                </ol>
            </nav>

            {/* header card */}
            <section className="relative overflow-hidden rounded-3xl border border-border bg-card">
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }} />

                <div className="relative flex flex-col gap-6 p-6 sm:p-8 md:flex-row md:items-center md:gap-10 lg:p-10">
                    {/* monogram */}
                    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-primary/15 bg-primary/10">
                        <div className="pointer-events-none absolute inset-0 opacity-[0.06]" style={{ backgroundImage: 'linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)', backgroundSize: '20px 20px' }} />
                        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, hsl(var(--primary) / 0.25), transparent 70%)' }} />
                        <span className="relative z-10 select-none font-bold text-white" style={{ fontSize: initials.length > 2 ? '2rem' : '2.5rem', textShadow: '0 0 24px hsl(var(--primary) / 0.5)' }}>
                            {initials || <BookOpen size={36} className="text-primary" />}
                        </span>
                    </div>

                    <div className="min-w-0 flex-1">
                        {batch.course?.level && <Pill className="mb-4">{batch.course.level}</Pill>}
                        <h1 className="text-h2 text-foreground">{courseTitle || batchName}</h1>
                        {batch.course?.description && (
                            <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{batch.course.description}</p>
                        )}

                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground">
                                <PlayCircle size={12} /> {sessions.length} sessions
                            </span>
                            {mocks.length > 0 && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground">
                                    <ClipboardList size={12} /> {mocks.length} mock tests
                                </span>
                            )}
                            {batch.startDate && (
                                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-foreground/[0.05] px-3 py-1.5 text-xs text-muted-foreground">
                                    <CalendarDays size={12} /> {FormatDate(batch.startDate)} — {FormatDate(batch.endDate)}
                                </span>
                            )}
                        </div>

                        {/* links */}
                        <div className="mt-4 flex flex-wrap gap-2">
                            {batch.zoomLink && (
                                <a href={batch.zoomLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-xs font-medium text-primary transition hover:bg-primary/15">
                                    <Video size={13} /> Join class
                                    <ExternalLink size={11} className="opacity-60" />
                                </a>
                            )}
                            {batch.whatsappLink && (
                                <a href={batch.whatsappLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-foreground/[0.04] px-4 py-2 text-xs font-medium text-muted-foreground transition hover:border-primary/30 hover:text-foreground">
                                    WhatsApp Group
                                    <ExternalLink size={11} className="opacity-60" />
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* tabs */}
            <SegmentedTabs
                ariaLabel="Batch sections"
                value={activeTab}
                onChange={setActiveTab}
                items={tabs}
            />

            {/* content */}
            <AnimatePresence mode="wait">
                {activeTab === "sessions" ? (
                    <motion.div key="sessions" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                        {/* Session video modal */}
                        {selectedSession && (
                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4" onClick={() => setSelectedSession(null)}>
                                <div className="relative w-full max-w-4xl" onClick={e => e.stopPropagation()}>
                                    <div className="flex items-center justify-between rounded-t-2xl border border-b-0 border-border bg-card px-5 py-3">
                                        <p className="text-sm font-medium text-foreground">{selectedSession.lecture?.title ?? 'Session Recording'}</p>
                                        <button onClick={() => setSelectedSession(null)} className="flex size-7 items-center justify-center rounded-lg text-muted-foreground hover:text-foreground transition">
                                            <X size={15} />
                                        </button>
                                    </div>
                                    <div className="relative aspect-video w-full overflow-hidden rounded-b-2xl border border-border bg-black">
                                        <iframe
                                            src={toEmbedUrl(selectedSession.lecture?.recording)}
                                            className="h-full w-full"
                                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                            allowFullScreen
                                        />
                                        {/* Block YouTube logo/title overlay at top-left */}
                                        <div className="absolute left-0 top-0 h-10 w-48 z-10" />
                                        {/* Block YouTube watermark at bottom-right (above controls) */}
                                        <div className="absolute bottom-12 right-0 h-10 w-32 z-10" />
                                    </div>
                                </div>
                            </div>
                        )}

                        {sessions.length ? (
                            <div className="space-y-2.5">
                                {sessions.map((session, index) => {
                                    const recording = session?.lecture?.recording;
                                    return (
                                        <div
                                            key={session._id}
                                            onClick={() => recording && setSelectedSession(session)}
                                            className={recording ? 'cursor-pointer' : ''}
                                        >
                                            <SessionCard session={session} index={index} level="user" />
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <EmptyState icon={PlayCircle} title="No sessions yet." description="Sessions will appear here once they're scheduled." />
                        )}
                    </motion.div>
                ) : (
                    <motion.div key="mocks" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
                        {mocks.length ? (
                            <div className="space-y-2.5">
                                {mocks.map((mock, i) => {
                                    const enrollmentMocks = enrollment?.mocks ?? [];
                                    const mockResultIds = (mock.results ?? []).map(r => r._id?.toString() ?? r.toString());
                                    const takenTest = enrollmentMocks.find(m => mockResultIds.includes(m._id?.toString() ?? m.toString()));
                                    const isCompleted = takenTest?.status === 'Completed';
                                    const isInProgress = !!takenTest && !isCompleted;
                                    const isLocked = mock.status === 'Locked';
                                    const isClickable = !isLocked;

                                    const statusLabel = isCompleted ? 'Attempted' : isInProgress ? 'In Progress' : mock.status;
                                    const statusCls = isCompleted
                                        ? 'bg-green-500/10 text-green-500'
                                        : isInProgress
                                        ? 'bg-amber-400/10 text-amber-400'
                                        : isLocked
                                        ? 'bg-foreground/[0.06] text-muted-foreground'
                                        : 'bg-primary/10 text-primary';
                                    const retakesLeft = isCompleted && mock.allowRetake ? 5 - (takenTest?.takes ?? 0) : null;

                                    return (
                                        <motion.div
                                            key={mock._id}
                                            initial={{ opacity: 0, y: 12 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: i * 0.04, duration: 0.35 }}
                                            onClick={() => handleMockClick(mock)}
                                            className={`group relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-4 sm:p-5 transition-colors duration-300 hover:border-primary/30 hover:bg-foreground/[0.04] ${isClickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-60'}`}
                                        >
                                            <span className="absolute left-0 top-0 h-full w-0.5 bg-gradient-to-b from-primary to-transparent" />
                                            <div className="flex items-center justify-between gap-4">
                                                <div className="flex min-w-0 items-center gap-4">
                                                    <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                                                        {mockLoading === mock._id
                                                            ? <Loader2 size={18} className="text-primary animate-spin" />
                                                            : <ClipboardList size={18} className="text-primary-soft" />
                                                        }
                                                    </div>
                                                    <div>
                                                        <p className="text-xs text-primary-soft">{batch?.course?.id?.toUpperCase()}</p>
                                                        <p className="mt-1 text-sm font-medium text-foreground/80">Mock {i + 1}</p>
                                                        {retakesLeft !== null && (
                                                            <p className={`mt-0.5 text-xs ${retakesLeft > 0 ? 'text-muted-foreground/60' : 'text-red-400/70'}`}>
                                                                {retakesLeft > 0 ? `${retakesLeft} retake${retakesLeft === 1 ? '' : 's'} left` : 'No retakes left'}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                                <span className={`rounded-full px-3 py-1 text-xs font-medium ${statusCls}`}>
                                                    {statusLabel}
                                                </span>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        ) : (
                            <EmptyState icon={ClipboardList} title="No mock tests yet." description="Mock tests will appear here once they're assigned." />
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

const BatchPageWrapper = () => (
    <Suspense fallback={<CourseSkeleton />}>
        <BatchPage />
    </Suspense>
);

export default BatchPageWrapper;
