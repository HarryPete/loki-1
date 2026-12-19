'use client'

import { Suspense, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import Image from 'next/image'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'
import { toPng } from 'html-to-image'
import jsPDF from 'jspdf'
import QRCode from 'qrcode'
import { Montserrat } from 'next/font/google'
import {
    Award, Book, BookOpen, Calendar, Check, ChevronRight,
    ClipboardList, Loader2, Lock, RotateCcw, User, Video,
} from 'lucide-react'

import fintsBrand from '@/assets/fints.png'
import { FormatDate } from '@/utility/FormatDate'
import SessionCard from '@/app/components/SessionCard'
import { Skeleton, ErrorState, SegmentedTabs, Pill, Badge } from '@/app/components/fints/Index'
import {
    Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger,
} from '@/components/ui/dialog'

const montserrat = Montserrat({ subsets: ['latin'] })

export const completedSessions = (sessions, type = '') => {
    if (!sessions) return 0
    const completed = sessions.filter((s) => s.status === 'Completed').length
    if (type === 'count') return completed
    return sessions.length ? (completed / sessions.length) * 100 : 0
}

export const sprintProgress = (enrollment) => {
    const sessionCompleted = enrollment.batch.sessions.filter((s) => s.status === 'Completed').length
    const sessionProgress = (sessionCompleted / enrollment.batch.sessions.length) * 70
    const mockProgress = (enrollment.mocks.length / enrollment.batch.mocks.length) * 30
    return sessionProgress + mockProgress
}

export const recordings = (sessions) => {
    const count = sessions.filter((s) => s.status === 'Completed').length
    return count === 0 ? 'NA' : count
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
const BatchSkeleton = () => (
    <div className="space-y-6" aria-busy="true" aria-label="Loading course">
        <Skeleton className="h-40 rounded-3xl" />
        <div className="flex gap-2">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-10 flex-1 rounded-full" />)}
        </div>
        <div className="space-y-3">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
    </div>
)


// ── Mock tile ─────────────────────────────────────────────────────────────────
const MockTile = ({ index, status, href, onClick, disabled, badge, retake, onRetake }) => {
    const isCompleted = status === 'Completed'
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={disabled ? undefined : { y: -2 }}
            transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
            className="group relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-4 transition-colors duration-300 hover:border-primary/30 hover:bg-foreground/[0.04] sm:p-5"
            style={disabled ? { opacity: 0.5, pointerEvents: 'none' } : undefined}
            onClick={!href ? onClick : undefined}
        >
            {href && <Link href={href} className="absolute inset-0" aria-label={`Mock ${index + 1}`} />}

            <span className={`absolute left-0 top-0 h-full w-0.5 transition-all duration-500 ${
                isCompleted ? 'bg-gradient-to-b from-primary to-transparent' : 'bg-border'
            }`} />

            <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4">
                    {/* icon tile — matches SessionCard */}
                    <div className={`relative flex size-11 shrink-0 items-center justify-center rounded-xl border transition-all duration-500 ${
                        isCompleted ? 'border-primary bg-primary shadow-glow' : 'border-border bg-foreground/[0.04]'
                    }`}>
                        <AnimatePresence mode="wait" initial={false}>
                            {isCompleted ? (
                                <motion.span key="done" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} exit={{ scale: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 18 }}>
                                    <Check size={18} className="text-white" strokeWidth={2.5} />
                                </motion.span>
                            ) : (
                                <motion.span key="icon" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }}>
                                    <ClipboardList size={16} className="text-muted-foreground" />
                                </motion.span>
                            )}
                        </AnimatePresence>
                    </div>

                    <div className="min-w-0">
                        <p className="text-xs text-primary-soft">Mock {index + 1}</p>
                        <p className="mt-1 truncate text-sm font-medium text-foreground/80 transition-colors duration-300 group-hover:text-foreground sm:text-base">
                            {badge === 'Restricted' ? 'Restricted' : status}
                        </p>
                    </div>
                </div>

                {/* status pill */}
                <span className={`flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium ${
                    badge === 'Restricted'
                        ? 'border-border bg-foreground/[0.03] text-muted-foreground'
                        : isCompleted
                        ? 'border-primary/30 bg-primary/10 text-primary-soft'
                        : 'border-border bg-foreground/[0.03] text-muted-foreground'
                }`}>
                    <span className={`size-1.5 rounded-full ${isCompleted ? 'bg-primary shadow-glow-sm' : 'bg-foreground/25'}`} />
                    {badge ?? status}
                </span>
            </div>

            {retake && (
                <button
                    onClick={(e) => { e.preventDefault(); onRetake() }}
                    className="relative z-10 mt-3 flex items-center gap-1.5 text-xs text-primary-soft transition hover:text-primary"
                >
                    <RotateCcw size={11} />
                    Retake available
                </button>
            )}
        </motion.div>
    )
}

// ── Main batch component ──────────────────────────────────────────────────────
const Batch = () => {
    const { data, status } = useSession()
    const [enrollment, setEnrollment] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [failed, setFailed] = useState(false)
    const [activeTab, setActiveTab] = useState('sessions')
    const [assignLoading, setAssignLoading] = useState(false)
    const [assignedMockId, setAssignedMockId] = useState(null)
    const [retakeLoading, setRetakeLoading] = useState(false)
    const [retakeMockId, setRetakeMockId] = useState(null)
    const params = useSearchParams()
    const enrolmentId = params.get('eId')
    const router = useRouter()
    const divRef = useRef(null)
    const [qrUrl, setQrUrl] = useState(null)

    const getEnrollment = async () => {
        setFailed(false)
        try {
            const { data: d } = await axios.get(`/api/enrollment/${enrolmentId}`)
            if (!d.batch.access || !d.access) {
                router.push('/dashboard')
                toast('Access Denied')
                return
            }
            setEnrollment(d)
            const verifyUrl = `${window.location.origin}/verify/${enrolmentId}`
            QRCode.toDataURL(verifyUrl, { width: 80, margin: 1, color: { dark: '#ffffff', light: '#00000000' } })
                .then(setQrUrl).catch(() => {})
        } catch (error) {
            toast.error(error.message)
            setFailed(true)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (status === 'authenticated') getEnrollment()
        else if (status === 'unauthenticated') router.push('/')
        else setIsLoading(true)
    }, [status])

    const handleAccess = (session, index) => {
        if (session.status === 'Completed')
            router.push(`/course/${enrollment.batch.course.id}/lecture?lectureId=${session.lecture._id}&&course=${enrollment.batch.course.id}&&id=${index + 1}`)
        else
            toast.error('Access denied')
    }

    const handleMock = async (mock) => {
        try {
            setAssignedMockId(mock.id)
            setAssignLoading(true)
            await axios.post('/api/assessment', {
                quizId: mock.quiz, enrollmentId: enrollment._id, batchId: enrollment.batch._id, id: mock.id,
            })
            const { data: updated } = await axios.get(`/api/enrollment/${enrolmentId}`)
            setEnrollment(updated)
            setActiveTab('mocks')
            toast.success('Mock assigned — ready to start!')
        } catch (error) {
            toast.error(error.message)
        } finally {
            setAssignLoading(false)
            setAssignedMockId(null)
        }
    }

    const handleRetake = async (id) => {
        try {
            setRetakeMockId(id)
            setRetakeLoading(true)
            const { data: d } = await axios.put(`/api/assessment/${id}`, { answers: [], status: 'Pending' })
            toast.success(d.message)
            router.push(`/mock-test?mockId=${id}`)
        } catch (error) {
            toast.error(error.message)
        } finally {
            setRetakeLoading(false)
        }
    }

    const downloadCertification = async () => {
        if (!divRef.current) return
        try {
            const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--card').trim()
            const backgroundColor = bgColor ? `hsl(${bgColor})` : '#0B0D12'
            const dataUrl = await toPng(divRef.current, { cacheBust: true, pixelRatio: 3, backgroundColor })
            const img = new window.Image()
            img.src = dataUrl
            await new Promise((res) => { img.onload = res })
            // size page exactly to image so no white margins appear
            const pdf = new jsPDF({
                orientation: img.width > img.height ? 'landscape' : 'portrait',
                unit: 'pt',
                format: [img.width, img.height],
            })
            pdf.addImage(dataUrl, 'PNG', 0, 0, img.width, img.height)
            pdf.save('fintsaml-certificate.pdf')
        } catch {
            toast.error('Failed to download certificate')
        }
    }

    if (status === 'loading' || isLoading) return <BatchSkeleton />
    if (failed) return <ErrorState title="Couldn't load your course" onRetry={() => { setIsLoading(true); getEnrollment() }} />

    const allSessionsDone = enrollment.batch.sessions.every((s) => s.status === 'Completed')
    const sprint = sprintProgress(enrollment)
    const batchName = enrollment.batch?.title?.split('-')?.[1]?.trim() || enrollment.batch?.title || 'Training Batch'
    const metaItems = [
        { icon: Book, label: enrollment.batch.course.id.toUpperCase() },
        { icon: Calendar, label: `${FormatDate(enrollment.batch.startDate)} – ${FormatDate(enrollment.batch.endDate)}` },
        { icon: User, label: enrollment.batch.mentor?.name || '—' },
    ]

    const tabs = [
        { id: 'sessions', label: 'Sessions', icon: Video, count: enrollment.batch.sessions.length },
        { id: 'mocks', label: 'Mocks', icon: ClipboardList, count: enrollment.batch.mocks.length },
    ]

    return (
        <div className="space-y-6 pb-10">
            {/* header card */}
            <motion.header
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }}
                />

                <div className="relative flex flex-col gap-6 px-6 py-7 sm:px-8 lg:flex-row lg:items-end lg:justify-between lg:px-10">
                    {/* left: pill + title + meta */}
                    <div>
                        <Pill className="mb-5">
                            <BookOpen size={14} className="text-primary" />
                            {enrollment.batch.course.id.toUpperCase()} · <Badge variant="primary" className="ml-0.5">Enrolled</Badge>
                        </Pill>
                        <h1 className="text-h1 text-foreground">{batchName}</h1>
                        <div className="mt-4 flex flex-wrap items-center gap-4">
                            {metaItems.map(({ icon: Icon, label }) => (
                                <span key={label} className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                    <Icon size={13} className="text-primary/60" />
                                    {label}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* right: sprint progress */}
                    <div className="flex items-center gap-4 rounded-2xl border border-border bg-foreground/[0.03] p-4 lg:min-w-[220px]">
                        <div className="flex-1">
                            <p className="text-xs text-muted-foreground">Sprint Progress</p>
                            <div className="mt-2 h-2 overflow-hidden rounded-full bg-foreground/[0.08]">
                                <motion.div
                                    initial={{ width: 0 }}
                                    animate={{ width: `${Math.min(sprint, 100)}%` }}
                                    transition={{ duration: 1, ease: 'easeOut' }}
                                    className="h-full rounded-full bg-gradient-to-r from-primary to-primary-soft"
                                />
                            </div>
                        </div>
                        <p className="text-xl font-semibold tabular-nums text-foreground">
                            {sprint.toFixed(0)}<span className="text-sm text-primary">%</span>
                        </p>
                    </div>
                </div>

                {/* certificate */}
                {allSessionsDone && (
                    <div className="relative mt-0 border-t border-border px-6 py-5 sm:px-8 lg:px-10">
                        <Dialog>
                            <DialogTrigger asChild>
                                <button className="flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary-soft transition hover:border-primary/50 hover:bg-primary/15">
                                    <Award size={16} />
                                    View certificate
                                </button>
                            </DialogTrigger>
                            <DialogContent className="w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-3xl border border-border bg-card p-0 text-foreground shadow-[0_30px_100px_rgba(0,0,0,0.5)] max-h-[95vh] overflow-y-auto">
                                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                                <div
                                    className="pointer-events-none absolute inset-0"
                                    style={{ background: "radial-gradient(45% 70% at 85% 0%, hsl(var(--primary) / 0.12), transparent 70%)" }}
                                />

                                <div className="relative p-5 sm:p-6">
                                    <DialogHeader>
                                        <div className="mb-4 flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
                                            <Award size={16} className="text-primary-soft" />
                                        </div>
                                        <DialogTitle className="text-h4 text-foreground">Your Certificate</DialogTitle>
                                        <DialogDescription className="pt-1 text-sm text-muted-foreground">{enrollment.batch.course.title}</DialogDescription>
                                    </DialogHeader>

                                    <div style={{ marginTop: 20, borderRadius: 12, overflow: 'hidden', maxWidth: 420, margin: '20px auto 0' }}>
                                    <div
                                        ref={divRef}
                                        className={montserrat.className}
                                        style={{ position: 'relative', overflow: 'hidden', background: 'hsl(var(--card))', display: 'flex', flexDirection: 'column' }}
                                    >


                                        {/* top bar — taglines */}
                                        <div style={{ flexShrink: 0, background: 'hsl(var(--primary))', padding: '6px 32px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
                                            <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.16em' }}>TRAININGS</div>
                                            <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.16em' }}>CERTIFICATIONS</div>
                                            <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.16em' }}>CONSULTANCY</div>
                                        </div>

                                        {/* orbit bg */}
                                        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
                                            {/* radial glow */}
                                            <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 520, height: 420, background: 'radial-gradient(ellipse, hsl(var(--primary) / 0.18) 0%, transparent 65%)' }} />
                                            {/* orbit rings */}
                                            {[160, 260, 360, 460].map((r, i) => (
                                                <div key={i} style={{ position: 'absolute', top: '50%', left: '50%', width: r, height: r, borderRadius: '50%', border: `1px solid hsl(var(--primary) / ${0.22 - i * 0.04})`, transform: 'translate(-50%, -50%)' }} />
                                            ))}
                                            {/* orbit dots */}
                                            {[
                                                { r: 160, angle: 40 }, { r: 260, angle: 130 }, { r: 360, angle: 220 }, { r: 160, angle: 200 }, { r: 260, angle: 310 }, { r: 460, angle: 70 }, { r: 460, angle: 260 },
                                            ].map(({ r, angle }, i) => {
                                                const rad = (angle * Math.PI) / 180
                                                return (
                                                    <div key={i} style={{ position: 'absolute', top: `calc(50% + ${Math.sin(rad) * r / 2}px)`, left: `calc(50% + ${Math.cos(rad) * r / 2}px)`, width: 5, height: 5, borderRadius: '50%', background: `hsl(var(--primary) / 0.55)`, transform: 'translate(-50%,-50%)', boxShadow: '0 0 6px hsl(var(--primary) / 0.5)' }} />
                                                )
                                            })}
                                        </div>

                                        {/* body */}
                                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', padding: '24px 32px 20px', position: 'relative', textAlign: 'center' }}>

                                            {/* ── TOP ── */}
                                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', marginTop: 8 }}>
                                                {/* logo + taglines stacked left */}
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
                                                    <img src={fintsBrand.src} alt="FINTS" style={{ height: 28, width: 'auto', maxWidth: 120, objectFit: 'contain', mixBlendMode: 'screen' }} />
                                                </div>
                                                {/* QR top-right, same total height as left block */}
                                                {qrUrl && (
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
                                                        <img src={qrUrl} alt="Verify" style={{ width: 46, height: 46 }} />
                                                        <div style={{ fontSize: 8, color: 'hsl(var(--primary))', letterSpacing: '0.12em' }}>SCAN TO VERIFY</div>
                                                    </div>
                                                )}
                                            </div>

                                            {/* ── MIDDLE ── */}
                                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '100%' }}>

                                                {/* certificate title */}
                                                <div style={{ marginTop: 24, marginBottom: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                                                    <div style={{ fontSize: 32, fontWeight: 700, color: 'hsl(var(--foreground))', lineHeight: 1.5, letterSpacing: '0.01em' }}>CERTIFICATE OF ACHIEVEMENT</div>
                                                    <div style={{ width: 48, height: 2, borderRadius: 2, background: 'hsl(var(--primary))' }} />
                                                </div>

                                                {/* presented to */}
                                                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.22em', marginBottom: 6 }}>THIS CERTIFICATE IS PROUDLY PRESENTED TO</div>

                                                {/* name */}
                                                <div style={{ fontSize: 34, fontWeight: 800, color: 'hsl(var(--primary))', letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: 4 }}>{enrollment.user.name}</div>
                                                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.2)', letterSpacing: '0.1em', marginBottom: 14 }}>{enrollment.user.email}</div>

                                                {/* course */}
                                                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.22em', marginTop: 16, marginBottom: 6 }}>FOR SUCCESSFUL COMPLETION OF</div>
                                                <div style={{ fontSize: 17, fontWeight: 700, color: '#fff', lineHeight: 1.3, marginBottom: 8 }}>{enrollment.batch.course.title}</div>
                                                <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.32)', letterSpacing: '0.06em' }}>
                                                    {new Date(enrollment.batch.startDate).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                    {'  –  '}
                                                    {new Date(enrollment.batch.endDate).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                </div>
                                            </div>

                                            {/* ── BOTTOM: signature ── */}
                                            <div style={{ width: '100%', paddingTop: 28 }}>
                                                <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 48 }}>
                                                    {/* founder */}
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.65)', fontFamily: "'Palatino Linotype', 'Palatino', 'Book Antiqua', cursive", fontWeight: 300, fontStyle: 'italic', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 6, marginBottom: 6, minWidth: 120 }}>Lokesh Naik</div>
                                                        <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.18em' }}>FOUNDER & DIRECTOR</div>
                                                    </div>
                                                    {/* date */}
                                                    <div style={{ textAlign: 'center' }}>
                                                        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 6, marginBottom: 6, minWidth: 120 }}>
                                                            {new Date(enrollment.batch.endDate).toLocaleString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                        </div>
                                                        <div style={{ fontSize: 8, color: 'rgba(255,255,255,0.28)', letterSpacing: '0.18em' }}>DATE OF ISSUE</div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* footer — WWW.FINTSAML.COM */}
                                        <div style={{ flexShrink: 0, background: 'hsl(var(--primary))', marginTop: 20, padding: '7px 32px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <div style={{ fontSize: 8, fontWeight: 600, color: 'rgba(255,255,255,0.85)', letterSpacing: '0.18em' }}>WWW.FINTSAML.COM</div>
                                        </div>
                                    </div>
                                    </div>

                                    <button
                                        onClick={downloadCertification}
                                        className="mt-5 flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white outline-none transition hover:brightness-90 hover:shadow-glow"
                                    >
                                        Download PDF
                                    </button>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                )}
            </motion.header>

            {/* tab bar */}
            <SegmentedTabs
                ariaLabel="Course sections"
                value={activeTab}
                onChange={setActiveTab}
                items={tabs.map((t) => ({ value: t.id, label: t.label, icon: t.icon, count: t.count }))}
            />

            {/* tab content */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                >
                    {activeTab === 'sessions' && (
                        <div className="space-y-3">
                            {enrollment.batch.sessions.map((session, index) => (
                                <div key={session._id} onClick={() => handleAccess(session, index)} className="cursor-pointer">
                                    <SessionCard session={session} index={index} level="user" />
                                </div>
                            ))}
                        </div>
                    )}

                    {activeTab === 'mocks' && (
                        <div className="space-y-3">
                            {enrollment.batch.mocks.map((batchMock, index) => {
                                const userMock  = enrollment.mocks[index]
                                const isAssigned = !!userMock
                                const isNext    = index === enrollment.mocks.length
                                const loading   = assignLoading && assignedMockId === batchMock.id
                                const restricted = batchMock?.hide

                                if (isAssigned) {
                                    const canRetake = batchMock?.status === 'Unlocked' && userMock.status === 'Completed' && !restricted
                                    return (
                                        <MockTile
                                            key={userMock._id}
                                            index={index}
                                            status={userMock.status}
                                            href={restricted ? undefined : (userMock.status === 'Pending' ? `/mock-test?mockId=${userMock._id}` : `/review-mock-test?mockId=${userMock._id}`)}
                                            disabled={restricted}
                                            badge={restricted ? 'Restricted' : userMock.status}
                                            retake={canRetake}
                                            onRetake={() => handleRetake(userMock._id)}
                                        />
                                    )
                                }

                                return (
                                    <motion.div
                                        key={batchMock._id ?? index}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        whileHover={isNext ? { y: -2 } : undefined}
                                        transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.4), ease: [0.22, 1, 0.36, 1] }}
                                        className="group relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-4 transition-colors duration-300 sm:p-5"
                                        style={!isNext ? { opacity: 0.5 } : undefined}
                                    >
                                        <span className="absolute left-0 top-0 h-full w-0.5 bg-border" />

                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex min-w-0 items-center gap-4">
                                                <div className="relative flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-foreground/[0.04]">
                                                    {isNext
                                                        ? <ClipboardList size={16} className="text-muted-foreground" />
                                                        : <Lock size={14} className="text-muted-foreground/50" />
                                                    }
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-xs text-primary-soft">Mock set {batchMock.id}</p>
                                                    <p className="mt-1 truncate text-sm font-medium text-foreground/80 sm:text-base">
                                                        {isNext ? 'Ready to start' : 'Upcoming'}
                                                    </p>
                                                </div>
                                            </div>

                                            {isNext ? (
                                                <button
                                                    disabled={assignLoading}
                                                    onClick={() => handleMock(batchMock)}
                                                    className="flex shrink-0 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:brightness-90 hover:shadow-glow disabled:opacity-60"
                                                >
                                                    {loading ? <Loader2 size={13} className="animate-spin" /> : null}
                                                    {loading ? 'Assigning…' : 'Start'}
                                                </button>
                                            ) : (
                                                <span className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-foreground/[0.03] px-3.5 py-1.5 text-xs font-medium text-muted-foreground">
                                                    <Lock size={10} />
                                                    Upcoming
                                                </span>
                                            )}
                                        </div>
                                    </motion.div>
                                )
                            })}
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    )
}

const Page = () => (
    <Suspense fallback={<BatchSkeleton />}>
        <Batch />
    </Suspense>
)

export default Page
