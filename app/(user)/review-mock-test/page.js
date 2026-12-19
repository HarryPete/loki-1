'use client'

import { Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'
import { toast } from 'sonner'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { toPng } from 'html-to-image'
import { Download, ArrowLeft } from 'lucide-react'
import { QuestionCard } from '@/app/components/QuestionCard'
import { Skeleton } from '@/app/components/fints/index'
import { FormatDate } from '@/utility/FormatDate'

/* ─── constants ──────────────────────────────────────────────── */
const FILTERS = [
    { id: 'all',       label: 'All',       dot: 'bg-primary',     badge: 'bg-primary/15 text-primary-soft' },
    { id: 'correct',   label: 'Correct',   dot: 'bg-emerald-400', badge: 'bg-emerald-400/15 text-emerald-400' },
    { id: 'partial',   label: 'Partial',   dot: 'bg-amber-500',   badge: 'bg-amber-500/15 text-amber-400' },
    { id: 'incorrect', label: 'Incorrect', dot: 'bg-red-500',     badge: 'bg-red-500/15 text-red-400' },
    { id: 'flagged',   label: 'Flagged',   dot: 'bg-amber-400',   badge: 'bg-amber-400/15 text-amber-400' },
]

/* ─── skeleton ───────────────────────────────────────────────── */
const ReviewSkeleton = () => (
    <div className="space-y-5" aria-busy="true" aria-label="Loading review">
        <Skeleton className="h-40 rounded-3xl" />
        <Skeleton className="h-11 rounded-full" />
        {[0, 1, 2].map(i => <Skeleton key={i} className="h-48 rounded-2xl" />)}
    </div>
)

/* ─── option state resolver ──────────────────────────────────── */
const optionState = (que, ind, mock) => {
    const isCorrect = mock.quiz.reference[que].answers.includes(ind + 1)
    const isSelected = mock.answers[que].answers.includes(ind + 1)
    const isFlagged  = mock.answers[que].isFlagged
    if (isFlagged)                  return 'flagged'
    if (isCorrect  && isSelected)   return 'correct'
    if (isCorrect  && !isSelected)  return 'missed'
    if (!isCorrect && isSelected)   return 'wrong'
    return 'neutral'
}

/* ─── main component ─────────────────────────────────────────── */
const Mock = () => {
    const { status }  = useSession()
    const router      = useRouter()
    const params      = useSearchParams()
    const mockId      = params.get('mockId')
    const exportRef   = useRef(null)

    const [mock,             setMock]             = useState(null)
    const [isLoading,        setIsLoading]        = useState(true)
    const [allIndices,       setAllIndices]       = useState([])
    const [correctAnswers,   setCorrectAnswers]   = useState([])
    const [incorrectAnswers, setIncorrectAnswers] = useState([])
    const [partialAnswers,   setPartialAnswers]   = useState([])
    const [flaggedAnswers,   setFlaggedAnswers]   = useState([])
    const [activeFilter,     setActiveFilter]     = useState('all')
    const [message,          setMessage]          = useState('')

    const getMockTest = async () => {
        try {
            const { data } = await axios.get(`/api/assessment/${mockId}`)
            setMock(data)

            const all = Array.from({ length: data.answers.length }, (_, i) => i)
            setAllIndices(all)

            const correct = [], incorrect = [], partial = [], flagged = []
            for (let i = 0; i < data.answers.length; i++) {
                if (data.answers[i].isFlagged) { flagged.push(i); continue }
                const ref = data.quiz.reference[i].answers
                const user = data.answers[i].answers
                const allCorrect = user.every(a => ref.includes(a)) && user.length === ref.length
                const someCorrect = user.some(a => ref.includes(a))
                if (allCorrect) correct.push(i)
                else if (someCorrect) partial.push(i)
                else incorrect.push(i)
            }
            setCorrectAnswers(correct)
            setIncorrectAnswers(incorrect)
            setPartialAnswers(partial)
            setFlaggedAnswers(flagged)

            const pct = (correct.length / data.answers.length) * 100
            if (pct >= 90)      setMessage(`Excellent! Strong grasp of the material — keep this standard.`)
            else if (pct >= 70) setMessage(`Good job! Solid understanding. Review partial and incorrect answers to sharpen further.`)
            else if (pct >= 50) setMessage(`Decent attempt. You're on the right track — revisit the gaps in your understanding.`)
            else                setMessage(`Keep going! Review the material thoroughly and practice regularly.`)
        } catch (error) {
            toast.error(error.message)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (status === 'authenticated')   getMockTest()
        else if (status === 'unauthenticated') router.push('/')
        else setIsLoading(true)
    }, [status])

    const { scrollY } = useScroll()
    const pillBg      = useTransform(scrollY, [60, 160], ['rgba(0,0,0,0)', 'var(--pill-bg)'])
    const pillBorder  = useTransform(scrollY, [60, 160], [0, 1])
    const pillPad     = useTransform(scrollY, [60, 160], [4, 10])

    const downloadReport = useCallback(() => {
        if (!exportRef.current) return
        toPng(exportRef.current, { cacheBust: true, pixelRatio: 2 })
            .then(url => { const a = document.createElement('a'); a.download = 'fintsaml-report.png'; a.href = url; a.click() })
            .catch(err => toast.error(err?.message || 'Failed to download'))
    }, [])

    if (status === 'loading' || isLoading) return <ReviewSkeleton />

    const total  = mock.answers.length
    const pct    = total > 0 ? Math.round((correctAnswers.length / total) * 100) : 0

    const filterMap  = { all: allIndices, correct: correctAnswers, partial: partialAnswers, incorrect: incorrectAnswers, flagged: flaggedAnswers }
    const counts     = { all: allIndices.length, correct: correctAnswers.length, partial: partialAnswers.length, incorrect: incorrectAnswers.length, flagged: flaggedAnswers.length }
    const activeIndices = filterMap[activeFilter]

    return (
        <div className="relative space-y-5 overflow-x-clip pb-12">

            {/* ── score hero ──────────────────────────────────── */}
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 80% at 100% 0%, hsl(var(--primary)/0.12), transparent 70%)' }} />

                <div className="relative flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-8">
                    {/* big score */}
                    <div className="flex shrink-0 flex-col items-center justify-center rounded-2xl border border-border bg-foreground/[0.03] px-6 py-5 text-center">
                        <span className="text-stat tabular-nums text-foreground">{pct}<span className="text-h4 text-muted-foreground">%</span></span>
                        <span className="mt-1 text-xs text-muted-foreground">correct</span>
                    </div>

                    {/* middle info */}
                    <div className="min-w-0 flex-1">
                        <button onClick={() => router.back()} className="mb-3 flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground">
                            <ArrowLeft size={12} /> Back
                        </button>
                        <p className="text-lg font-semibold text-foreground">{mock.enrollment.user.name}</p>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            {mock.enrollment.batch.title.split('-')[0].trim()} · Set {mock.quiz.title.split('-')[0][0]} · {FormatDate(mock.updatedAt)}
                        </p>
                        <p className="mt-3 text-sm leading-relaxed text-foreground/60 italic">{message}</p>
                    </div>

                    {/* right stats + download */}
                    <div className="flex shrink-0 flex-col items-end gap-3">
                        <div className="flex gap-2">
                            {[
                                { label: 'Correct',   v: correctAnswers.length,   cls: 'border-emerald-400/30 bg-emerald-400/[0.08] text-emerald-400' },
                                { label: 'Incorrect', v: incorrectAnswers.length, cls: 'border-red-500/30 bg-red-500/[0.08] text-red-400' },
                                { label: 'Total',     v: total,                   cls: 'border-border bg-foreground/[0.04] text-muted-foreground' },
                            ].map(({ label, v, cls }) => (
                                <div key={label} className={`flex flex-col items-center rounded-xl border px-3 py-2 ${cls}`}>
                                    <span className="text-base font-bold tabular-nums leading-none">{v}</span>
                                    <span className="mt-0.5 text-[0.6rem] opacity-75">{label}</span>
                                </div>
                            ))}
                        </div>
                        <button
                            onClick={downloadReport}
                            className="flex items-center gap-1.5 rounded-xl border border-border bg-foreground/[0.03] px-3 py-2 text-xs text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
                        >
                            <Download size={12} /> Download report
                        </button>
                    </div>
                </div>
            </motion.div>

            {/* export card — positioned off-screen so toPng can render it */}
            <div className="pointer-events-none absolute -left-[9999px] top-0">
                <div ref={exportRef} style={{ width: 400, fontFamily: 'Inter, system-ui, sans-serif', background: '#0d0f14', borderRadius: 20, overflow: 'hidden' }}>
                    {/* top accent */}
                    <div style={{ height: 3, background: 'linear-gradient(90deg, #D72D43, #FF8794)' }} />

                    {/* header */}
                    <div style={{ padding: '20px 24px 16px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div>
                                <p style={{ color: '#D72D43', fontSize: 10, fontWeight: 700, letterSpacing: 2, textTransform: 'uppercase', margin: 0 }}>FINTS AML</p>
                                <p style={{ color: '#fff', fontSize: 15, fontWeight: 600, margin: '3px 0 0' }}>Mock Test Report</p>
                            </div>
                            <div style={{ background: 'rgba(215,45,67,0.12)', border: '1px solid rgba(215,45,67,0.3)', borderRadius: 10, padding: '6px 14px', textAlign: 'center' }}>
                                <p style={{ color: '#FF8794', fontSize: 9, margin: 0, letterSpacing: 1 }}>SCORE</p>
                                <p style={{ color: '#fff', fontSize: 26, fontWeight: 700, margin: 0, lineHeight: 1.1 }}>{pct}<span style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)' }}>%</span></p>
                            </div>
                        </div>
                    </div>

                    {/* user info */}
                    <div style={{ padding: '14px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        <p style={{ color: '#fff', fontSize: 13, fontWeight: 600, margin: 0 }}>{mock.enrollment.user.name}</p>
                        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 10, margin: '3px 0 0' }}>
                            {mock.enrollment.batch.title.split('-')[0].trim()} · Set {mock.quiz.title.split('-')[0][0]} · {FormatDate(mock.updatedAt)}
                        </p>
                    </div>

                    {/* stats row */}
                    <div style={{ display: 'flex', gap: 10, padding: '14px 24px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                        {[
                            { label: 'Correct',   v: correctAnswers.length,   bg: 'rgba(34,197,94,0.1)',  border: 'rgba(34,197,94,0.3)',  color: '#4ade80' },
                            { label: 'Incorrect', v: incorrectAnswers.length, bg: 'rgba(239,68,68,0.1)',  border: 'rgba(239,68,68,0.3)',  color: '#f87171' },
                            { label: 'Partial',   v: partialAnswers.length,   bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.3)', color: '#fbbf24' },
                            { label: 'Total',     v: total,                   bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.5)' },
                        ].map(({ label, v, bg, border, color }) => (
                            <div key={label} style={{ flex: 1, background: bg, border: `1px solid ${border}`, borderRadius: 10, padding: '8px 6px', textAlign: 'center' }}>
                                <p style={{ color, fontSize: 16, fontWeight: 700, margin: 0, lineHeight: 1 }}>{v}</p>
                                <p style={{ color: 'rgba(255,255,255,0.35)', fontSize: 9, margin: '3px 0 0', letterSpacing: 0.5 }}>{label.toUpperCase()}</p>
                            </div>
                        ))}
                    </div>

                    {/* footer */}
                    <div style={{ padding: '10px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: 9, margin: 0 }}>fintsaml.com</p>
                        <p style={{ color: 'rgba(255,255,255,0.2)', fontSize: 9, margin: 0 }}>AML Training Platform</p>
                    </div>
                </div>
            </div>

            {/* ── filter pills (sticky) ────────────────────────── */}
            <motion.div
                className="sticky top-[var(--navbar-h,4rem)] z-20 -mx-4 overflow-x-auto [scrollbar-width:none] sm:-mx-6 lg:-mx-8"
                style={{
                    backgroundColor: pillBg,
                    borderBottomWidth: pillBorder,
                    borderBottomStyle: 'solid',
                    borderBottomColor: 'hsl(var(--border))',
                    backdropFilter: 'blur(12px)',
                    WebkitBackdropFilter: 'blur(12px)',
                    paddingTop: pillPad,
                    paddingBottom: pillPad,
                    '--pill-bg': 'hsl(var(--background) / 0.92)',
                }}
            >
                <div className="flex gap-2 px-4 sm:px-6 lg:px-8">
                    {FILTERS.map(f => (
                        <button
                            key={f.id}
                            onClick={() => setActiveFilter(f.id)}
                            className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 ${
                                activeFilter === f.id
                                    ? 'border-primary/40 bg-primary/10 text-foreground shadow-glow-sm'
                                    : 'border-border bg-card text-muted-foreground hover:border-primary/20 hover:text-foreground'
                            }`}
                        >
                            <span className={`size-1.5 rounded-full ${f.dot}`} />
                            {f.label}
                            <span className={`rounded-full px-1.5 py-0.5 text-[0.6rem] font-semibold ${activeFilter === f.id ? f.badge : 'bg-foreground/[0.06] text-muted-foreground'}`}>
                                {counts[f.id]}
                            </span>
                        </button>
                    ))}
                </div>
            </motion.div>

            {/* ── question list ────────────────────────────────── */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={activeFilter}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-4"
                >
                    {activeIndices.length === 0 ? (
                        <div className="py-16 text-center text-sm text-muted-foreground">No questions in this category.</div>
                    ) : (
                        activeIndices.map((que, i) => (
                            <QuestionCard
                                key={que}
                                question={mock.quiz.reference[que]}
                                displayIndex={i + 1}
                                isFlagged={mock.answers[que].isFlagged}
                                optionState={(ind) => optionState(que, ind, mock)}
                            />
                        ))
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    )
}

const Page = () => (
    <Suspense fallback={<ReviewSkeleton />}>
        <Mock />
    </Suspense>
)

export default Page
