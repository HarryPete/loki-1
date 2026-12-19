'use client'

import { Suspense, useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { Check, ClipboardList, Loader2, Lock, RotateCcw } from 'lucide-react'
import { Skeleton, EmptyState, ErrorState } from '@/app/components/fints'

export const pendingSessions = (sessions) =>
    sessions.filter((s) => s.status === 'Upcoming').length

export const recordings = (sessions) => {
    const count = sessions.filter((s) => s.status === 'Completed').length
    return count === 0 ? 'NA' : count
}

const MocksSkeleton = () => (
    <div className="space-y-6" aria-busy="true" aria-label="Loading mocks">
        <Skeleton className="h-6 w-40 rounded-full" />
        <div className="space-y-3">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-20 rounded-2xl" />)}
        </div>
    </div>
)

const Batch = () => {
    const { data, status } = useSession()
    const [enrollment, setEnrollment] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [failed, setFailed] = useState(false)
    const [assignLoading, setAssignLoading] = useState(false)
    const [assignedMockId, setAssignedMockId] = useState(null)
    const [retakeLoading, setRetakeLoading] = useState(false)
    const [retakeMockId, setRetakeMockId] = useState(null)
    const params = useSearchParams()
    const enrolmentId = params.get('eId')
    const router = useRouter()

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

    const handleMock = async (mock) => {
        try {
            setAssignedMockId(mock.id)
            setAssignLoading(true)
            const { data: d } = await axios.post('/api/assessment', {
                quizId: mock.quiz, enrollmentId: enrollment._id, batchId: enrollment.batch._id, id: mock.id,
            })
            toast.success(d.message)
            getEnrollment()
        } catch (error) {
            toast.error(error.message)
        } finally {
            setAssignLoading(false)
        }
    }

    const handleRetake = async (e, id) => {
        e.preventDefault()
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

    if (status === 'loading' || isLoading) return <MocksSkeleton />
    if (failed) return <ErrorState title="Couldn't load mocks" onRetry={() => { setIsLoading(true); getEnrollment() }} />

    const { batch, mocks } = enrollment
    const pendingMocks = batch.mocks.slice(mocks.length)

    return (
        <div className="space-y-8 pb-10">
            {/* upcoming / ready mocks */}
            {pendingMocks.length > 0 && (
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Weekly mock tests</h2>
                    <div className="space-y-3">
                        {batch.mocks.slice(mocks.length).map((mock, relIndex) => {
                            const absIndex = mocks.length + relIndex
                            const isNext = relIndex === 0
                            const loading = assignLoading && assignedMockId === mock.id
                            return (
                                <motion.div
                                    key={mock._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: relIndex * 0.05, duration: 0.35 }}
                                    className={`relative overflow-hidden rounded-2xl border p-4 transition-all duration-300 ${
                                        isNext ? 'border-primary/30 bg-primary/[0.04]' : 'border-border bg-foreground/[0.02] opacity-60'
                                    }`}
                                >
                                    <span className={`absolute left-0 top-0 h-full w-0.5 ${isNext ? 'bg-primary' : 'bg-border'}`} />
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${isNext ? 'border-primary/30 bg-primary/10' : 'border-border bg-foreground/[0.03]'}`}>
                                                <ClipboardList size={16} className={isNext ? 'text-primary-soft' : 'text-muted-foreground'} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-foreground">Mock set {mock.id}</p>
                                                <p className="text-xs text-muted-foreground">{isNext ? 'Ready to start' : 'Upcoming'}</p>
                                            </div>
                                        </div>

                                        {isNext ? (
                                            <button
                                                disabled={assignLoading}
                                                onClick={() => handleMock(mock)}
                                                className="flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-white transition hover:brightness-90 disabled:opacity-60"
                                            >
                                                {loading && <Loader2 size={13} className="animate-spin" />}
                                                {loading ? 'Assigning…' : 'Start'}
                                            </button>
                                        ) : (
                                            <span className="flex size-7 items-center justify-center rounded-full border border-border">
                                                <Lock size={12} className="text-muted-foreground" />
                                            </span>
                                        )}
                                    </div>
                                </motion.div>
                            )
                        })}
                    </div>
                </section>
            )}

            {/* assigned / completed mocks */}
            {mocks.length > 0 && (
                <section className="space-y-4">
                    <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Enrolled mock tests</h2>
                    <div className="space-y-3">
                        {mocks.map((mock, index) => {
                            const batchMock = batch.mocks[index]
                            const canRetake = batchMock?.status === 'Unlocked' && mock.status === 'Completed' && !batchMock?.hide
                            const isCompleted = mock.status === 'Completed'
                            const retaking = retakeLoading && retakeMockId === mock._id
                            return (
                                <motion.div
                                    key={mock._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.04, duration: 0.35 }}
                                    className="group relative overflow-hidden rounded-2xl border border-border bg-foreground/[0.025] p-4 transition-colors duration-300 hover:border-primary/30 hover:bg-foreground/[0.04]"
                                >
                                    <span className={`absolute left-0 top-0 h-full w-0.5 ${isCompleted ? 'bg-gradient-to-b from-primary to-transparent' : 'bg-border'}`} />

                                    {!batchMock?.hide && (
                                        <Link href={mock.status === 'Pending' ? `/mock-test?mockId=${mock._id}` : `/review-mock-test?mockId=${mock._id}`} className="absolute inset-0" />
                                    )}

                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3">
                                            <div className={`flex size-10 shrink-0 items-center justify-center rounded-xl border ${isCompleted ? 'border-primary/30 bg-primary/10' : 'border-border bg-foreground/[0.03]'}`}>
                                                <ClipboardList size={16} className={isCompleted ? 'text-primary-soft' : 'text-muted-foreground'} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-foreground">Mock {index + 1}</p>
                                                <p className="text-xs text-muted-foreground">{batchMock?.hide ? 'Restricted' : mock.status}</p>
                                            </div>
                                        </div>

                                        {isCompleted ? (
                                            <span className="flex size-7 items-center justify-center rounded-full bg-primary/15">
                                                <Check size={13} className="text-primary-soft" />
                                            </span>
                                        ) : (
                                            <span className="rounded-full border border-border bg-foreground/[0.03] px-3 py-1 text-xs text-muted-foreground">
                                                Pending
                                            </span>
                                        )}
                                    </div>

                                    {canRetake && (
                                        <button
                                            onClick={(e) => handleRetake(e, mock._id)}
                                            disabled={retaking}
                                            className="relative mt-3 flex items-center gap-1.5 text-xs text-primary-soft transition hover:text-primary disabled:opacity-60"
                                        >
                                            {retaking ? <Loader2 size={11} className="animate-spin" /> : <RotateCcw size={11} />}
                                            {retaking ? 'Resetting…' : 'Retake available — click to reset'}
                                        </button>
                                    )}
                                </motion.div>
                            )
                        })}
                    </div>
                </section>
            )}

            {batch.mocks.length === 0 && (
                <EmptyState icon={ClipboardList} title="No mocks yet" description="Mock tests will appear here once your instructor assigns them." />
            )}
        </div>
    )
}

const Page = () => (
    <Suspense fallback={<MocksSkeleton />}>
        <Batch />
    </Suspense>
)

export default Page
