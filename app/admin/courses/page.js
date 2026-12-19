'use client'

import { useEffect, useState } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { toast } from 'sonner'
import { BookOpen } from 'lucide-react'
import CourseCard from '@/app/components/CourseCard'
import { EmptyState, Pill, Skeleton } from '@/app/components/fints/Index'

const LEVEL_ORDER = ['Fundamentals', 'Intermediate', 'Advanced', 'Expert']

const CourseSkeleton = () => (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true">
        {Array.from({ length: 8 }).map((_, i) => (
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
    const [activeLevel, setActiveLevel] = useState('All')

    useEffect(() => { getCourses() }, [])

    const getCourses = async () => {
        try {
            const { data } = await axios.get('/api/course')
            setCourses(data)
        } catch (error) {
            toast.error(error.message)
        } finally {
            setIsLoading(false)
        }
    }

    const removeCourse = async (id) => {
        try {
            const { data } = await axios.delete(`/api/course/${id}`)
            setCourses(data)
        } catch (error) {
            toast.error(error.message)
        }
    }

    const total = courses?.length ?? 0
    const availableLevels = courses
        ? ['All', ...LEVEL_ORDER.filter(l => courses.some(c => c.level === l)),
           ...courses.map(c => c.level || 'Other').filter(l => !LEVEL_ORDER.includes(l) && l !== 'All').filter((l, i, a) => a.indexOf(l) === i)]
        : ['All']
    const filtered = activeLevel === 'All' ? courses : courses?.filter(c => (c.level || 'Other') === activeLevel)

    return (
        <div className="flex flex-col gap-6">

            {/* header card */}
            <motion.header
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.18), transparent 70%)' }} />
                <div className="relative px-6 py-10 sm:px-8 lg:px-10">
                    <Pill className="mb-5">Course library</Pill>
                    <h1 className="text-h2 text-foreground">Training <span className="text-primary">Courses</span></h1>
                    <p className="mt-3 max-w-xl text-base text-muted-foreground">Manage your compliance training course catalogue and content.</p>
                    {total > 0 && <div className="mt-5"><Pill>{total} courses available</Pill></div>}
                </div>
            </motion.header>

            {/* filter buttons */}
            {!isLoading && courses?.length > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-wrap gap-2"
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

            {/* grid */}
            {isLoading ? (
                <CourseSkeleton />
            ) : !courses?.length ? (
                <EmptyState icon={BookOpen} title="No courses yet" description="Add your first course to get started." />
            ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                    {(filtered ?? []).map((course, i) => (
                        <motion.div
                            key={course._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.06, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <CourseCard level="admin" course={course} removeCourse={removeCourse} />
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default Courses
