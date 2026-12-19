'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { BookOpen } from 'lucide-react'

import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import CourseCard from '../components/CourseCard'
import { EmptyState, ErrorState, PageShell, Pill, Badge, Skeleton } from '../components/fints'

const LEVEL_ORDER = ['Fundamentals', 'Intermediate', 'Advanced', 'Expert']

const CourseGrid = ({ courses }) => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {courses.map((course, i) => (
            <motion.div
                key={course._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
                <CourseCard level="user" course={course} />
            </motion.div>
        ))}
    </div>
)

const CourseSkeleton = () => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Loading courses">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <div key={i} className="min-h-[280px] overflow-hidden rounded-[1.35rem] border border-border bg-card p-5">
                <Skeleton className="h-[150px] w-full rounded-xl" />
                <Skeleton className="mt-5 h-3 w-20 rounded-full" />
                <Skeleton className="mt-3 h-4 w-3/4 rounded-full" />
            </div>
        ))}
    </div>
)

const Courses = () => {
    const [courses, setCourses] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [failed, setFailed] = useState(false)
    const [activeLevel, setActiveLevel] = useState('All')

    useEffect(() => {
        getCourses()
    }, [])

    const getCourses = async () => {
        setFailed(false)
        setIsLoading(true)
        try {
            const { data } = await axios.get('/api/course')
            setCourses(data)
        } catch (error) {
            console.error(error.message)
            setFailed(true)
        } finally {
            setIsLoading(false)
        }
    }

    const total = courses?.length ?? 0
    const availableLevels = courses
        ? ['All', ...LEVEL_ORDER.filter(l => courses.some(c => c.level === l)),
           ...courses.map(c => c.level || 'Other').filter(l => !LEVEL_ORDER.includes(l) && l !== 'All').filter((l, i, a) => a.indexOf(l) === i)]
        : ['All']
    const filtered = activeLevel === 'All' ? courses : courses?.filter(c => (c.level || 'Other') === activeLevel)

    return (
        <PageShell navbar={<Navbar />} footer={<Footer />}>
            {/* header card */}
            <motion.header
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative mb-6 overflow-hidden rounded-3xl border border-border bg-card"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }} />
                <div className="relative px-6 py-10 sm:px-8 lg:px-10">
                    <Pill className="mb-5">FINTS Academy</Pill>
                    <h1 className="text-h2 text-foreground">Professional <span className="text-primary">Certifications</span></h1>
                    <p className="mt-3 max-w-xl text-base text-muted-foreground">Industry-recognised AML and sanctions programmes built for compliance professionals at every level.</p>
                    {total > 0 && (
                        <div className="mt-5">
                            <Pill>{total} courses available</Pill>
                        </div>
                    )}
                </div>
            </motion.header>

            {!isLoading && !failed && courses?.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="mb-6 flex flex-wrap gap-2"
                >
                    {availableLevels.map(level => (
                        <button
                            key={level}
                            onClick={() => setActiveLevel(level)}
                            className={`rounded-full border px-4 py-1.5 text-xs font-medium transition-all duration-200 ${
                                activeLevel === level
                                    ? 'border-primary bg-primary text-white shadow-glow-sm'
                                    : 'border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground'
                            }`}
                        >
                            {level}
                        </button>
                    ))}
                </motion.div>
            )}

            {isLoading ? (
                <CourseSkeleton />
            ) : failed ? (
                <ErrorState
                    title="Couldn't load courses"
                    description="Something went wrong fetching the catalogue. Check your connection and try again."
                    onRetry={getCourses}
                />
            ) : !courses?.length ? (
                <EmptyState
                    icon={BookOpen}
                    title="No courses yet"
                    description="The catalogue is being prepared. Check back soon."
                />
            ) : (
                <CourseGrid courses={filtered ?? []} />
            )}
        </PageShell>
    )
}

export default Courses
