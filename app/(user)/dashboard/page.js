'use client'

import { useEffect, useState } from 'react'

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import axios from 'axios'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen, GraduationCap } from 'lucide-react'
import BatchCard from '@/app/components/BatchCard'
import WorkspaceLoader from '@/app/components/WorkspaceLoader'
import { Badge, EmptyState, Pill } from '@/app/components/fints/index'

const getGreeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 18) return 'Good afternoon'
    return 'Good evening'
}

const Dashboard = () => {
    const { data, status } = useSession()
    const router           = useRouter()
    const [userData,   setUserData]   = useState(null)
    const [isLoading,  setIsLoading]  = useState(true)

    const getUserData = async () => {
        try {
            const { data: d } = await axios.get(`/api/user/${data.user.id}`)
            setUserData(d)
            if (!d.isProfileComplete) router.push('/settings')
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (status === 'authenticated')        getUserData()
        else if (status === 'unauthenticated') router.push('/')
        else                                   setIsLoading(true)
    }, [status])

    if (status === 'loading' || isLoading) return <WorkspaceLoader />

    const firstName    = userData?.name?.split(' ')[0]
    const enrollments  = userData?.enrollments ?? []
    const total        = enrollments.length

    return (
        <div className="space-y-8">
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
                    style={{ background: "radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)" }}
                />

                <div className="relative flex flex-col justify-between gap-6 px-6 py-7 sm:px-8 lg:flex-row lg:items-end lg:px-10">
                    <div>
                        <Pill className="mb-5">
                            <GraduationCap size={14} className="text-primary" />
                            FINTS Academy Â· <Badge variant="primary" className="ml-0.5">Learner</Badge>
                        </Pill>

                        <h1 className="text-h2 text-foreground">
                            {getGreeting()},{' '}
                            <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">
                                {firstName}.
                            </span>
                        </h1>

                        <p className="mt-4 text-base text-muted-foreground">
                            Here are your enrolled batches. Pick up where you left off.
                        </p>

                        {total > 0 && (
                            <p className="mt-3 text-sm font-medium text-primary-soft">
                                <span className="text-foreground">{total}</span>{' '}
                                {total === 1 ? 'batch' : 'batches'} enrolled
                            </p>
                        )}
                    </div>
                </div>
            </motion.header>

            {/* batch grid */}
            {enrollments.length > 0 ? (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    <AnimatePresence initial>
                        {enrollments.map((enrollment, index) => (
                            <motion.div
                                key={enrollment._id}
                                layout
                                initial={{ opacity: 0, y: 16 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.4,
                                    delay: Math.min(index * 0.06, 0.3),
                                    ease: [0.22, 1, 0.36, 1],
                                }}
                                className="h-full"
                            >
                                <BatchCard
                                    batch={enrollment.batch}
                                    enrollment={enrollment}
                                    level="user"
                                />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            ) : (
                <EmptyState
                    icon={BookOpen}
                    title="No enrollments yet"
                    description="You haven't been enrolled in any batch. Check back once your enrollment is confirmed."
                    action={
                        <button
                            onClick={() => router.push('/courses')}
                            className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-90 hover:shadow-glow"
                        >
                            Browse courses
                        </button>
                    }
                />
            )}
        </div>
    )
}

export default Dashboard
