'use client'

import Image from "next/image"
import axios from "axios"
import { toast } from "sonner"
import { Suspense, useEffect, useState } from "react"
import { usePathname, useSearchParams } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { CheckCircle2, XCircle, MinusCircle, Flag, Users, ChevronLeft } from "lucide-react"
import defaultDP from '../../../../../assets/defaultDP.png'
import Link from "next/link"

const getVerdict = (referenceAnswers, userAnswers, isFlagged) => {
    if (isFlagged) return 'flagged'
    if (!userAnswers?.length) return 'wrong'
    const allCorrect = userAnswers.every(a => referenceAnswers.includes(a)) && userAnswers.length === referenceAnswers.length
    const someCorrect = userAnswers.some(a => referenceAnswers.includes(a))
    if (allCorrect) return 'correct'
    if (someCorrect) return 'partial'
    return 'wrong'
}

const VERDICT_STYLES = {
    correct: { border: 'border-emerald-500/30 bg-emerald-500/5', badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', dot: 'bg-emerald-400' },
    partial: { border: 'border-amber-500/30 bg-amber-500/5', badge: 'bg-amber-500/10 text-amber-400 border-amber-500/20', dot: 'bg-amber-400' },
    wrong: { border: 'border-red-500/30 bg-red-500/5', badge: 'bg-red-500/10 text-red-400 border-red-500/20', dot: 'bg-red-400' },
    flagged: { border: 'border-yellow-500/30 bg-yellow-500/5', badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', dot: 'bg-yellow-400' },
}

const MockReport = () => {
    const [isLoading, setIsLoading] = useState(true)
    const [batch, setBatch] = useState(null)
    const [viewResult, setViewResult] = useState(-1)
    const [filter, setFilter] = useState('all')
    const params = useSearchParams()
    const set = params.get('mock')
    const pathname = usePathname()
    const batchId = pathname.split('/')[3]

    useEffect(() => { getBatch() }, [])

    const getBatch = async () => {
        try {
            const { data } = await axios.get(`/api/batch/${batchId}`)
            setBatch(data)
        } catch (error) {
            toast.error(error.message)
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoading) return (
        <div className="flex h-64 items-center justify-center">
            <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
    )

    const index = batch?.mocks?.findIndex(m => m.id === Number(set)) ?? -1
    const mock = batch?.mocks?.[index]
    if (!mock) return <div className="p-8 text-sm text-muted-foreground">Mock not found.</div>

    const selectedResult = viewResult >= 0 ? mock.results[viewResult] : null
    const reference = mock.quiz?.reference ?? []

    const computedAnswers = selectedResult?.answers ?? []
    const counts = computedAnswers.reduce((acc, ans, i) => {
        const v = getVerdict(reference[i]?.answers ?? [], ans.answers, ans.isFlagged)
        acc[v] = (acc[v] || 0) + 1
        return acc
    }, { correct: 0, partial: 0, wrong: 0, flagged: 0 })

    const filterOptions = [
        { key: 'all', label: 'All', count: reference.length },
        { key: 'correct', label: 'Correct', count: counts.correct },
        { key: 'partial', label: 'Partial', count: counts.partial },
        { key: 'wrong', label: 'Wrong', count: counts.wrong },
        { key: 'flagged', label: 'Flagged', count: counts.flagged },
    ]

    const visibleIndices = computedAnswers.reduce((acc, ans, i) => {
        const v = getVerdict(reference[i]?.answers ?? [], ans.answers, ans.isFlagged)
        if (filter === 'all' || v === filter) acc.push(i)
        return acc
    }, [])

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-6">
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-transparent" />
                <div className="flex items-start justify-between gap-4">
                    <div className="space-y-1">
                        <Link href={`/admin/batches/${batchId}`} className="mb-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors">
                            <ChevronLeft size={12} /> Back to batch
                        </Link>
                        <h1 className="text-lg font-semibold">Mock Report</h1>
                        <p className="text-sm text-muted-foreground">Set {set} &nbsp;·&nbsp; {batchId}</p>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl border border-border bg-foreground/[0.04] px-4 py-2.5">
                        <Users size={14} className="text-primary-soft" />
                        <span className="text-sm font-medium">{mock.results.length} participants</span>
                    </div>
                </div>
            </div>

            <div className="flex flex-col gap-5 lg:flex-row">
                {/* Participant list */}
                <div className="lg:w-[320px] shrink-0">
                    <div className="lg:sticky lg:top-28 space-y-2 max-h-[75vh] overflow-y-auto pr-1">
                        {mock.results.length === 0 && (
                            <p className="rounded-xl border border-border bg-foreground/[0.025] p-6 text-center text-sm text-muted-foreground">No participants yet</p>
                        )}
                        {mock.results.map((result, i) => (
                            <motion.button
                                key={result._id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.03 }}
                                onClick={() => { setViewResult(i); setFilter('all') }}
                                className={`w-full rounded-xl border p-4 text-left transition-all duration-200 ${
                                    viewResult === i
                                        ? 'border-primary/40 bg-primary/10'
                                        : 'border-border bg-foreground/[0.025] hover:border-primary/20 hover:bg-foreground/[0.04]'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <Image
                                        className="size-8 rounded-full object-cover object-top"
                                        width={40} height={40}
                                        src={result.enrollment?.user?.imageURL || defaultDP}
                                        alt={result.enrollment?.user?.name ?? ''}
                                    />
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-foreground/80">{result.enrollment?.user?.name ?? 'Unknown'}</p>
                                        <p className="truncate text-xs text-muted-foreground">{result._id}</p>
                                    </div>
                                </div>
                                {result.answers?.length > 0 && (() => {
                                    const c = result.answers.reduce((a, ans, qi) => {
                                        const v = getVerdict(mock.quiz?.reference?.[qi]?.answers ?? [], ans.answers, ans.isFlagged)
                                        a[v] = (a[v] || 0) + 1
                                        return a
                                    }, { correct: 0, partial: 0, wrong: 0 })
                                    return (
                                        <div className="mt-3 flex gap-2 text-xs">
                                            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-emerald-400">{c.correct}C</span>
                                            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-amber-400">{c.partial}P</span>
                                            <span className="rounded-full bg-red-500/10 px-2 py-0.5 text-red-400">{c.wrong}W</span>
                                        </div>
                                    )
                                })()}
                            </motion.button>
                        ))}
                    </div>
                </div>

                {/* Detail panel */}
                <div className="flex-1 min-w-0">
                    <AnimatePresence mode="wait">
                        {viewResult === -1 ? (
                            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground">
                                Select a participant to view their answers
                            </motion.div>
                        ) : selectedResult?.answers?.length === 0 ? (
                            <motion.div key="not-taken" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-border text-sm text-muted-foreground">
                                {selectedResult.enrollment?.user?.name} has not submitted this mock yet
                            </motion.div>
                        ) : (
                            <motion.div key={viewResult} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
                                {/* Score summary */}
                                <div className="grid grid-cols-4 gap-3">
                                    {[
                                        { label: 'Correct', count: counts.correct, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
                                        { label: 'Partial', count: counts.partial, color: 'text-amber-400', bg: 'bg-amber-500/10 border-amber-500/20' },
                                        { label: 'Wrong', count: counts.wrong, color: 'text-red-400', bg: 'bg-red-500/10 border-red-500/20' },
                                        { label: 'Flagged', count: counts.flagged, color: 'text-yellow-400', bg: 'bg-yellow-500/10 border-yellow-500/20' },
                                    ].map(({ label, count, color, bg }) => (
                                        <div key={label} className={`rounded-xl border p-4 text-center ${bg}`}>
                                            <p className={`text-2xl font-bold ${color}`}>{count}</p>
                                            <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                                        </div>
                                    ))}
                                </div>

                                {/* Filter tabs */}
                                <div className="flex flex-wrap gap-2">
                                    {filterOptions.map(({ key, label, count }) => (
                                        <button
                                            key={key}
                                            onClick={() => setFilter(key)}
                                            className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-all ${
                                                filter === key
                                                    ? 'border-primary/40 bg-primary/10 text-primary-soft'
                                                    : 'border-border bg-foreground/[0.03] text-muted-foreground hover:border-primary/20'
                                            }`}
                                        >
                                            {label} <span className="ml-1 opacity-60">{count}</span>
                                        </button>
                                    ))}
                                </div>

                                {/* Questions */}
                                <div className="space-y-3">
                                    {visibleIndices.map((qi, i) => {
                                        const ref = reference[qi]
                                        const ans = computedAnswers[qi]
                                        const verdict = getVerdict(ref?.answers ?? [], ans?.answers, ans?.isFlagged)
                                        const styles = VERDICT_STYLES[verdict]
                                        return (
                                            <motion.div
                                                key={qi}
                                                initial={{ opacity: 0, y: 8 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: i * 0.02 }}
                                                className={`rounded-2xl border p-5 space-y-4 ${styles.border}`}
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="space-y-1 flex-1 min-w-0">
                                                        <p className="text-xs text-muted-foreground">Question {qi + 1}</p>
                                                        <p className="text-sm font-medium text-foreground/90 leading-relaxed">{ref?.question}</p>
                                                        {ref?.extendedQuestion?.length > 0 && (
                                                            <div className="mt-2 space-y-1">
                                                                {ref.extendedQuestion.map((s, si) => (
                                                                    <p key={si} className="text-xs text-muted-foreground">{si + 1}. {s}</p>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className={`shrink-0 rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${styles.badge}`}>
                                                        {verdict}
                                                    </span>
                                                </div>
                                                <div className="space-y-2">
                                                    {ref?.options?.map((opt, oi) => {
                                                        const optNum = oi + 1
                                                        const isCorrect = ref.answers.includes(optNum)
                                                        const isSelected = ans?.answers?.includes(optNum)
                                                        return (
                                                            <div
                                                                key={oi}
                                                                className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm transition-all ${
                                                                    isCorrect
                                                                        ? 'border-emerald-500/30 bg-emerald-500/5 text-emerald-300'
                                                                        : isSelected
                                                                        ? 'border-red-500/30 bg-red-500/5 text-red-300'
                                                                        : 'border-border bg-foreground/[0.02] text-foreground/50'
                                                                }`}
                                                            >
                                                                <span>{optNum}. {opt.option}</span>
                                                                {isCorrect && <CheckCircle2 size={15} className="shrink-0 text-emerald-400" />}
                                                                {!isCorrect && isSelected && <XCircle size={15} className="shrink-0 text-red-400" />}
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            </motion.div>
                                        )
                                    })}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    )
}

const Page = () => (
    <Suspense fallback={
        <div className="flex h-64 items-center justify-center">
            <div className="size-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
        </div>
    }>
        <MockReport />
    </Suspense>
)

export default Page
