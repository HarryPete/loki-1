'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import axios from 'axios'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'
import { useDispatch, useSelector } from 'react-redux'
import { addAnswerTemplate, flagQuestion, updateAnswer, updateOptions, updateVerdict } from '@/store/slices/mockAnswerReducer'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Check, Download, Loader2, Save } from 'lucide-react'
import { Skeleton } from '@/app/components/fints/index'

const MockSkeleton = () => (
    <div className="space-y-6" aria-busy="true" aria-label="Loading mock test">
        <Skeleton className="h-24 rounded-3xl" />
        <div className="flex gap-2">
            {[0,1,2,3,4].map(i => <Skeleton key={i} className="size-10 rounded-full" />)}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
        <div className="flex gap-3">
            <Skeleton className="h-12 w-32 rounded-xl" />
            <Skeleton className="h-12 flex-1 rounded-xl" />
        </div>
    </div>
)


const Mock = () => {
    const { data, status } = useSession()
    const dispatch = useDispatch()
    const [mock, setMock] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const params = useSearchParams()
    const mockId = params.get('mockId')
    const isReview = params.get('review') === 'true'
    const router = useRouter()
    const [index, setIndex] = useState(0)
    const [active, setActive] = useState(null)
    const [reviewAnswers, setReviewAnswers] = useState([])
    const mockAnswers = useSelector((state) => state.mockAnswers.responses)
    const [reviewQuestions, setReviewQuestions] = useState([])

    const getMockTest = async () => {
        try {
            const { data: d } = await axios.get(`/api/assessment/${mockId}`)
            setActive(d.quiz.reference)
            setMock(d)
            if (isReview && d.status === 'Completed' && d.answers?.length) {
                setReviewAnswers(d.answers)
            } else {
                dispatch(addAnswerTemplate({ length: d.quiz.reference.length }))
            }
        } catch (error) {
            toast.error(error.message)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (status === 'authenticated') getMockTest()
        else if (status === 'unauthenticated') router.push('/')
        else setIsLoading(true)
    }, [status])

    const handleSave = () => {
        localStorage.setItem(mockId, JSON.stringify(mockAnswers))
        toast.success('Progress saved!')
    }

    const onSubmit = async () => {
        let score = 0
        for (let i = 0; i < mockAnswers.length; i++) {
            mock.quiz.reference[i].answers.every((answer) => {
                if (mockAnswers[i].answers.includes(answer) && mock.quiz.reference[i].answers.length === mockAnswers[i].answers.length) {
                    score++
                    dispatch(updateVerdict({ index: i, verdict: 'Correct' }))
                } else if (mockAnswers[i].answers.includes(answer) && mock.quiz.reference[i].answers.length !== mockAnswers[i].answers.length)
                    dispatch(updateVerdict({ index: i, verdict: 'Partial' }))
                else if (!mockAnswers[i].answers.includes(answer))
                    dispatch(updateVerdict({ index: i, verdict: 'Incorrect' }))
                else
                    dispatch(updateVerdict({ index: i, verdict: 'Flagged' }))
            })
        }

        const mockDetails = { answers: mockAnswers, score, status: 'Completed' }
        try {
            setSubmitting(true)
            const { data: d } = await axios.put(`/api/assessment/${mockId}`, mockDetails)
            toast.success(d.message)
            router.back()
        } catch (error) {
            toast.error(error.message)
        } finally {
            setSubmitting(false)
        }
    }

    if (status === 'loading' || isLoading) return <MockSkeleton />

    const answers = isReview ? reviewAnswers : mockAnswers

    // Compute verdicts client-side in review mode from stored answers vs correct answers
    const getVerdict = (questionIndex, answerEntry) => {
        if (!isReview || !answerEntry) return answerEntry?.verdict ?? null
        const correct = active[questionIndex]?.answers ?? []
        const chosen  = answerEntry?.answers ?? []
        if (!chosen.length) return 'Incorrect'
        const allCorrectChosen = correct.every(c => chosen.includes(c))
        if (allCorrectChosen && chosen.length === correct.length) return 'Correct'
        if (chosen.some(c => correct.includes(c))) return 'Partial'
        return 'Incorrect'
    }

    const current = active[index]
    const currentAnswer = answers[index]
    const answered = currentAnswer?.answers?.length > 0
    const isFlagged = currentAnswer?.isFlagged
    const canGoNext = (answered || isFlagged) && index < answers.length - 1
    const isLast = index === answers.length - 1
    const canFinish = isLast && (answered || isFlagged)
    const answeredCount = answers.filter(a => a?.answers?.length > 0 || a?.isFlagged).length
    const progress = (answeredCount / answers.length) * 100

    const correctAnswers = current?.answers ?? []
    const verdict = getVerdict(index, currentAnswer)

    const downloadReport = async () => {
        const { jsPDF } = await import('jspdf')
        const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
        const W = 210, H = 297, m = 18

        const total = answers.length
        const pct   = total > 0 ? Math.round((totalCorrect / total) * 100) : 0
        const grade = pct >= 80 ? 'DISTINCTION' : pct >= 60 ? 'PASS' : 'NEEDS IMPROVEMENT'
        const gradeColor = pct >= 80 ? [34,197,94] : pct >= 60 ? [251,191,36] : [239,68,68]

        const arc = (cx, cy, r, lw, startDeg, endDeg, color) => {
            const steps = 80
            const s = (startDeg * Math.PI) / 180
            const e = (endDeg   * Math.PI) / 180
            doc.setDrawColor(...color)
            doc.setLineWidth(lw)
            for (let i = 0; i < steps; i++) {
                const a1 = s + ((e - s) * i) / steps
                const a2 = s + ((e - s) * (i + 1)) / steps
                doc.line(cx + r * Math.cos(a1), cy + r * Math.sin(a1),
                         cx + r * Math.cos(a2), cy + r * Math.sin(a2))
            }
        }

        // ── Background ───────────────────────────────────────────────
        doc.setFillColor(12, 12, 12)
        doc.rect(0, 0, W, H, 'F')

        // ── FINTS logo ───────────────────────────────────────────────
        let logoLoaded = false
        try {
            const img = new Image()
            img.src = '/assets/fints.png'
            await new Promise((res, rej) => { img.onload = res; img.onerror = rej })
            const canvas = document.createElement('canvas')
            const scale = 4
            canvas.width  = img.naturalWidth  * scale
            canvas.height = img.naturalHeight * scale
            const ctx = canvas.getContext('2d')
            ctx.scale(scale, scale)
            ctx.fillStyle = '#0C0C0C'
            ctx.fillRect(0, 0, img.naturalWidth, img.naturalHeight)
            ctx.globalCompositeOperation = 'screen'
            ctx.drawImage(img, 0, 0)
            const logoH = 10, logoW = logoH * (img.naturalWidth / img.naturalHeight)
            doc.addImage(canvas.toDataURL('image/png'), 'PNG', m, m, logoW, logoH)
            logoLoaded = true
        } catch { /* fallback below */ }
        if (!logoLoaded) {
            doc.setTextColor(220,50,50); doc.setFontSize(16); doc.setFont('helvetica','bold')
            doc.text('FINTS', m, m + 8)
        }

        // ── Top-right label ──────────────────────────────────────────
        doc.setTextColor(45,45,45); doc.setFontSize(7.5); doc.setFont('helvetica','normal')
        doc.text('SCORE REPORT', W - m, m + 7, { align: 'right' })

        // ── Thin red line ─────────────────────────────────────────────
        doc.setDrawColor(220,50,50); doc.setLineWidth(0.5)
        doc.line(m, 30, W - m, 30)

        // ══ HERO SECTION ═════════════════════════════════════════════
        // Left half: title + meta + big pct
        const lx = m, lw = 108

        doc.setTextColor(255,255,255); doc.setFontSize(22); doc.setFont('helvetica','bold')
        doc.text(mock.quiz.title, lx, 46)

        const metaItems = [
            { k: 'Student', v: mock.enrollment.user.name },
            { k: 'Batch',   v: mock.enrollment.batch.title },
            { k: 'Mock ID', v: mockId },
            { k: 'Date',    v: new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'}) },
        ]
        const colW2 = 95
        metaItems.forEach(({ k, v }, i) => {
            const mx = lx + (i % 2) * colW2
            const my = 57 + Math.floor(i / 2) * 14
            doc.setTextColor(50,50,50); doc.setFontSize(7.5); doc.setFont('helvetica','normal')
            doc.text(k.toUpperCase(), mx, my)
            doc.setTextColor(230,230,230); doc.setFontSize(10); doc.setFont('helvetica','bold')
            doc.text(v, mx, my + 7)
        })

        // Big percentage
        doc.setTextColor(220,50,50); doc.setFontSize(80); doc.setFont('helvetica','bold')
        doc.text(`${pct}%`, lx - 1, 128)

        doc.setTextColor(45,45,45); doc.setFontSize(8); doc.setFont('helvetica','normal')
        doc.text('PERCENTILE SCORE', lx, 136)

        // Grade badge
        doc.setFillColor(...gradeColor.map(c=>Math.round(c*0.15)))
        doc.setDrawColor(...gradeColor); doc.setLineWidth(0.3)
        const badgeW = doc.getTextWidth(grade) + 10
        doc.roundedRect(lx, 141, badgeW, 9, 2, 2, 'FD')
        doc.setTextColor(...gradeColor); doc.setFontSize(7.5); doc.setFont('helvetica','bold')
        doc.text(grade, lx + badgeW / 2, 147, { align: 'center' })

        doc.setDrawColor(22,22,22)

        // ── Divider ───────────────────────────────────────────────────
        doc.setDrawColor(22,22,22); doc.setLineWidth(0.3)
        doc.line(m, 162, W - m, 162)

        // ══ BREAKDOWN SECTION ════════════════════════════════════════
        doc.setTextColor(45,45,45); doc.setFontSize(7.5); doc.setFont('helvetica','bold')
        doc.text('BREAKDOWN', m, 171)

        const rows = [
            { label: 'Correct', value: totalCorrect, color: [34,197,94]  },
            { label: 'Partial',  value: totalPartial,  color: [251,191,36] },
            { label: 'Wrong',   value: totalWrong,   color: [239,68,68]  },
        ]
        const barTrackW = W - m * 2 - 36, barH = 4, rowGap = 18

        rows.forEach(({ label, value, color }, i) => {
            const ry2 = 180 + i * rowGap
            // Label
            doc.setTextColor(100,100,100); doc.setFontSize(8); doc.setFont('helvetica','normal')
            doc.text(label, m, ry2)
            // Count
            doc.setTextColor(...color); doc.setFontSize(9); doc.setFont('helvetica','bold')
            doc.text(String(value), m + 22, ry2, { align: 'right' })
            // Bar track
            doc.setFillColor(22,22,22)
            doc.roundedRect(m + 26, ry2 - barH, barTrackW, barH, barH/2, barH/2, 'F')
            // Bar fill
            const fillW = total > 0 ? (value / total) * barTrackW : 0
            if (fillW > 0) {
                doc.setFillColor(...color)
                doc.roundedRect(m + 26, ry2 - barH, fillW, barH, barH/2, barH/2, 'F')
            }
            // Pct label at end
            doc.setTextColor(50,50,50); doc.setFontSize(7); doc.setFont('helvetica','normal')
            doc.text(`${total > 0 ? Math.round((value/total)*100) : 0}%`, W - m, ry2, { align: 'right' })
        })


        // ── Footer ───────────────────────────────────────────────────
        doc.setFillColor(16,16,16)
        doc.rect(0, H - 18, W, 18, 'F')
        doc.setDrawColor(28,28,28); doc.setLineWidth(0.3)
        doc.line(0, H - 18, W, H - 18)
        doc.setTextColor(45,45,45); doc.setFontSize(7); doc.setFont('helvetica','normal')
        doc.text('Financial Crime Trusted Source FZC  ·  fintsacademy.com', m, H - 7)
        doc.text(`Generated ${new Date().toLocaleDateString()}`, W - m, H - 7, { align: 'right' })

        doc.save(`${mock.quiz.title.replace(/\s+/g, '_')}_scorecard.pdf`)
    }

    const toggleFlag = () => {
        if (!isFlagged) setReviewQuestions(prev => [...prev, index])
        else setReviewQuestions(prev => prev.filter(q => q !== index))
        dispatch(flagQuestion({ index, isFlagged: !isFlagged }))
    }

    // Review mode: score summary stats
    const totalCorrect = isReview ? answers.filter((a, i) => getVerdict(i, a) === 'Correct').length   : 0
    const totalWrong   = isReview ? answers.filter((a, i) => getVerdict(i, a) === 'Incorrect').length : 0
    const totalPartial = isReview ? answers.filter((a, i) => getVerdict(i, a) === 'Partial').length   : 0

    return (
        <div className="space-y-5 pb-10">
            {/* header */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card p-5 sm:p-6"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{ background: 'radial-gradient(55% 70% at 90% 0%, hsl(var(--primary)/0.10), transparent 70%)' }}
                />
                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-xs text-primary-soft">{isReview ? 'Review mode' : 'Mock test'}</p>
                        <h1 className="mt-0.5 text-lg font-semibold text-foreground">
                            {isReview ? mock.quiz.title : `All the best, ${mock.enrollment.user.name}!`}
                        </h1>
                        <p className="mt-1 text-xs text-muted-foreground">
                            {mock.enrollment.batch.title.split('-')[0].trim()} · {mock.quiz.reference.length} questions
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        {isReview ? (
                            <>
                                <div className="flex items-center gap-3 rounded-xl border border-border bg-foreground/[0.03] px-4 py-2 text-xs">
                                    <span className="text-green-500 font-semibold">{totalCorrect} correct</span>
                                    <span className="text-muted-foreground/40">·</span>
                                    <span className="text-amber-400 font-semibold">{totalPartial} partial</span>
                                    <span className="text-muted-foreground/40">·</span>
                                    <span className="text-red-500 font-semibold">{totalWrong} wrong</span>
                                </div>
                                {/* <button
                                    onClick={downloadReport}
                                    className="flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] px-4 py-2 text-xs text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
                                >
                                    <Download size={13} />
                                    Report
                                </button> */}
                            </>
                        ) : (
                            <>
                                <button
                                    onClick={handleSave}
                                    className="flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] px-4 py-2 text-xs text-muted-foreground transition hover:border-primary/30 hover:text-foreground"
                                >
                                    <Save size={13} />
                                    Save progress
                                </button>
                                <div className="hidden sm:flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] px-4 py-2">
                                    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-foreground/[0.08]">
                                        <motion.div
                                            animate={{ width: `${progress}%` }}
                                            transition={{ duration: 0.4 }}
                                            className="h-full rounded-full bg-gradient-to-r from-primary to-primary-soft"
                                        />
                                    </div>
                                    <span className="text-xs tabular-nums text-muted-foreground">{answeredCount}/{answers.length}</span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </motion.div>

            {/* question grid nav */}
            <div className="flex flex-wrap gap-1.5">
                {answers.map((ans, i) => {
                    const isDone = ans?.answers?.length > 0 || ans?.isFlagged
                    const isCurrent = i === index
                    const v = getVerdict(i, ans)
                    const rvStyle = isReview
                        ? v === 'Correct'   ? 'border-green-500/50 bg-green-500/10 text-green-500'
                        : v === 'Incorrect' ? 'border-red-500/50 bg-red-500/10 text-red-500'
                        : v === 'Partial'   ? 'border-amber-400/50 bg-amber-400/10 text-amber-400'
                        : 'border-border bg-foreground/[0.03] text-muted-foreground'
                        : null
                    return (
                        <button
                            key={i}
                            onClick={() => {
                                if (isReview) { setIndex(i); return; }
                                if (i === index) return;
                                const currentAnswered = answers[index]?.answers?.length > 0 || answers[index]?.isFlagged;
                                if (!currentAnswered && i > index) return;
                                setIndex(i);
                            }}
                            className={`flex size-9 items-center justify-center rounded-full border text-xs font-medium transition-all duration-200 ${
                                isCurrent
                                    ? 'border-primary bg-primary text-white shadow-glow-sm'
                                    : isReview
                                    ? rvStyle
                                    : ans?.isFlagged
                                    ? 'border-amber-400/50 bg-amber-400/10 text-amber-400'
                                    : isDone
                                    ? 'border-primary/30 bg-primary/10 text-primary-soft'
                                    : 'border-border bg-foreground/[0.03] text-muted-foreground'
                            }`}
                        >
                            {!isReview && isDone && !isCurrent && !ans?.isFlagged ? <Check size={11} /> : i + 1}
                        </button>
                    )
                })}
            </div>

            {/* flagged review bar — only in take mode */}
            {!isReview && (
                <AnimatePresence>
                    {reviewQuestions.length > 0 && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-amber-400/20 bg-amber-400/[0.04] px-4 py-3">
                                <BookmarkCheck size={14} className="text-amber-400" />
                                <span className="text-xs text-muted-foreground">Flagged for review:</span>
                                {reviewQuestions.map((q) => (
                                    <button
                                        key={q}
                                        onClick={() => {
                                            const currentAnswered = answers[index]?.answers?.length > 0 || answers[index]?.isFlagged;
                                            if (!currentAnswered && q > index) return;
                                            setIndex(q);
                                        }}
                                        className={`flex size-7 items-center justify-center rounded-full border text-xs transition ${
                                            q === index
                                                ? 'border-amber-400 bg-amber-400 text-white'
                                                : 'border-amber-400/40 text-amber-400 hover:bg-amber-400/10'
                                        }`}
                                    >
                                        {q + 1}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            )}

            {/* question card */}
            <AnimatePresence mode="wait">
                <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.22 }}
                    className="relative overflow-hidden rounded-2xl border border-border bg-card p-5 sm:p-7"
                >
                    {isReview && verdict && (
                        <span className={`absolute right-4 top-4 flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.65rem] font-medium ${
                            verdict === 'Correct'   ? 'bg-green-500/10 text-green-500 border border-green-500/30'
                            : verdict === 'Incorrect' ? 'bg-red-500/10 text-red-500 border border-red-500/30'
                            : verdict === 'Partial'   ? 'bg-amber-400/10 text-amber-400 border border-amber-400/30'
                            : 'bg-foreground/[0.06] text-muted-foreground border border-border'
                        }`}>
                            {verdict}
                        </span>
                    )}
                    {!isReview && isFlagged && (
                        <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-amber-400/10 px-2.5 py-1 text-[0.65rem] text-amber-400">
                            <Bookmark size={10} />
                            Flagged
                        </span>
                    )}

                    <p className="mb-4 text-xs font-medium text-muted-foreground">Question {index + 1} of {answers.length}</p>

                    <p className="text-sm font-semibold leading-relaxed text-foreground sm:text-base">{current.question}</p>

                    {current?.extendedQuestion?.length > 0 && (
                        <div className="mt-3 space-y-1 border-l-2 border-primary/30 pl-4">
                            {current.extendedQuestion.map((sentence, i) => (
                                <p key={i} className="text-sm text-muted-foreground">{i + 1}. {sentence}</p>
                            ))}
                        </div>
                    )}

                    <div className="mt-5 space-y-2.5">
                        {current.options.map((opt, ind) => {
                            const optNum = ind + 1
                            const checked = currentAnswer?.answers?.includes(optNum)
                            const isCorrect = correctAnswers.includes(optNum)

                            let optCls, checkboxCls, labelCls = 'text-foreground/80'
                            if (isReview) {
                                if (checked && isCorrect) {
                                    // user selected the right answer
                                    optCls = 'border-green-500/50 bg-green-500/[0.08]'
                                    checkboxCls = 'data-[state=checked]:border-green-500 data-[state=checked]:bg-green-500'
                                    labelCls = 'text-green-500 font-medium'
                                } else if (checked && !isCorrect) {
                                    // user selected the wrong answer
                                    optCls = 'border-red-500/50 bg-red-500/[0.08]'
                                    checkboxCls = 'data-[state=checked]:border-red-500 data-[state=checked]:bg-red-500'
                                    labelCls = 'text-red-500'
                                } else if (!checked && isCorrect) {
                                    // correct answer user missed
                                    optCls = 'border-green-500/30 bg-green-500/[0.04]'
                                    checkboxCls = 'data-[state=unchecked]:border-green-500/50'
                                    labelCls = 'text-green-500/80 font-medium'
                                } else {
                                    optCls = 'border-border bg-foreground/[0.025]'
                                    checkboxCls = 'data-[state=checked]:border-primary data-[state=checked]:bg-primary'
                                }
                            } else {
                                optCls = checked
                                    ? 'border-primary/40 bg-primary/[0.06]'
                                    : 'border-border bg-foreground/[0.025] hover:border-primary/20 hover:bg-foreground/[0.04]'
                                checkboxCls = 'data-[state=checked]:border-primary data-[state=checked]:bg-primary'
                            }

                            return (
                                <label
                                    key={ind}
                                    className={`flex items-start gap-4 rounded-xl border px-4 py-3.5 transition-all duration-200 ${optCls} ${isReview ? 'cursor-default' : 'cursor-pointer'}`}
                                >
                                    <Checkbox
                                        id={`opt-${ind}`}
                                        checked={!!checked}
                                        disabled={isReview}
                                        onCheckedChange={(c) => {
                                            if (isReview) return
                                            if (c) dispatch(updateAnswer({ index, answer: optNum, isFlagged: false }))
                                            else dispatch(updateOptions({ index, option: optNum, isFlagged: false }))
                                        }}
                                        className={`mt-0.5 shrink-0 ${checkboxCls}`}
                                    />
                                    <span className={`text-sm leading-relaxed ${labelCls}`}>{opt.option}</span>
                                </label>
                            )
                        })}
                    </div>
                </motion.div>
            </AnimatePresence>

            {/* nav controls */}
            <div className="flex items-center gap-3">
                <button
                    disabled={index < 1}
                    onClick={() => setIndex(p => p - 1)}
                    className="flex size-11 items-center justify-center rounded-xl border border-border bg-foreground/[0.03] text-muted-foreground transition hover:border-primary/30 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                >
                    <ArrowLeft size={16} />
                </button>

                {!isReview && (
                    <button
                        onClick={toggleFlag}
                        className={`flex size-11 items-center justify-center rounded-xl border transition ${
                            isFlagged
                                ? 'border-amber-400/40 bg-amber-400/10 text-amber-400'
                                : 'border-border bg-foreground/[0.03] text-muted-foreground hover:border-amber-400/30 hover:text-amber-400'
                        }`}
                        aria-label={isFlagged ? 'Remove flag' : 'Flag for review'}
                    >
                        {isFlagged ? <BookmarkCheck size={16} /> : <Bookmark size={16} />}
                    </button>
                )}

                <div className="flex-1" />

                {isReview ? (
                    <button
                        disabled={isLast}
                        onClick={() => setIndex(p => p + 1)}
                        className="flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] px-5 py-2.5 text-sm text-muted-foreground transition hover:border-primary/30 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Next <ArrowRight size={15} />
                    </button>
                ) : canFinish ? (
                    <button
                        onClick={onSubmit}
                        disabled={submitting}
                        className="flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white transition hover:brightness-90 hover:shadow-glow disabled:opacity-60"
                    >
                        {submitting ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />}
                        {submitting ? 'Submitting…' : 'Finish'}
                    </button>
                ) : (
                    <button
                        disabled={!canGoNext}
                        onClick={() => setIndex(p => p + 1)}
                        className="flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.03] px-5 py-2.5 text-sm text-muted-foreground transition hover:border-primary/30 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Next
                        <ArrowRight size={15} />
                    </button>
                )}
            </div>
        </div>
    )
}

const Page = () => (
    <Suspense fallback={<MockSkeleton />}>
        <Mock />
    </Suspense>
)

export default Page
