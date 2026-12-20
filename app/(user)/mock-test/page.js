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
import { ArrowLeft, ArrowRight, Bookmark, BookmarkCheck, Check, Loader2, Save } from 'lucide-react'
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
    const verdict = currentAnswer?.verdict

    const toggleFlag = () => {
        if (!isFlagged) setReviewQuestions(prev => [...prev, index])
        else setReviewQuestions(prev => prev.filter(q => q !== index))
        dispatch(flagQuestion({ index, isFlagged: !isFlagged }))
    }

    // Review mode: score summary stats
    const totalCorrect  = isReview ? reviewAnswers.filter(a => a?.verdict === 'Correct').length  : 0
    const totalWrong    = isReview ? reviewAnswers.filter(a => a?.verdict === 'Incorrect').length : 0
    const totalPartial  = isReview ? reviewAnswers.filter(a => a?.verdict === 'Partial').length   : 0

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
                            <div className="flex items-center gap-3 rounded-xl border border-border bg-foreground/[0.03] px-4 py-2 text-xs">
                                <span className="text-green-500 font-semibold">{totalCorrect} correct</span>
                                <span className="text-muted-foreground/40">·</span>
                                <span className="text-amber-400 font-semibold">{totalPartial} partial</span>
                                <span className="text-muted-foreground/40">·</span>
                                <span className="text-red-500 font-semibold">{totalWrong} wrong</span>
                            </div>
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
                    const rvStyle = isReview
                        ? ans?.verdict === 'Correct'   ? 'border-green-500/50 bg-green-500/10 text-green-500'
                        : ans?.verdict === 'Incorrect' ? 'border-red-500/50 bg-red-500/10 text-red-500'
                        : ans?.verdict === 'Partial'   ? 'border-amber-400/50 bg-amber-400/10 text-amber-400'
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
