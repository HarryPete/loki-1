'use client'

import { Suspense, useEffect, useState } from 'react'
import axios from 'axios'
import { toast } from 'sonner'
import { useSearchParams } from 'next/navigation'
import { motion } from 'framer-motion'
import { ChevronRight, Video } from 'lucide-react'
import Link from 'next/link'
import { Skeleton } from '@/app/components/fints'

const LectureSkeleton = () => (
    <div className="space-y-6" aria-busy="true" aria-label="Loading lecture">
        <Skeleton className="h-6 w-48 rounded-full" />
        <Skeleton className="h-40 rounded-2xl" />
        <Skeleton className="aspect-video w-full rounded-2xl" />
    </div>
)

const Page = () => {
    const [lecture, setLecture] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const params = useSearchParams()
    const id = params.get('id')
    const lectureId = params.get('lectureId')
    const course = params.get('course')
    const [embedUrl, setEmbedUrl] = useState('')

    useEffect(() => { getLecture() }, [])

    const getLecture = async () => {
        try {
            const { data } = await axios.get(`/api/lecture/${lectureId}`)
            setEmbedUrl(data.recording)
            setLecture(data)
        } catch (error) {
            toast.error(error.message)
        } finally {
            setIsLoading(false)
        }
    }

    if (isLoading) return <LectureSkeleton />

    return (
        <div className="space-y-6">
            {/* breadcrumb */}
            <nav aria-label="Breadcrumb">
                <ol className="inline-flex items-center gap-1 rounded-full border border-border bg-foreground/[0.04] py-1.5 pl-4 pr-3 text-xs text-muted-foreground">
                    <li><Link href="/dashboard" className="transition hover:text-foreground">Dashboard</Link></li>
                    <ChevronRight size={12} className="text-foreground/20" />
                    <li className="flex items-center gap-1.5 font-medium text-foreground">
                        <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" />
                        {course?.toUpperCase()} · Lecture {id}
                    </li>
                </ol>
            </nav>

            {/* lecture info card */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative overflow-hidden rounded-2xl border border-border bg-card"
            >
                <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />

                {/* header */}
                <div className="flex items-center gap-3 border-b border-border px-5 py-4">
                    <span className="flex size-9 items-center justify-center rounded-lg border border-primary/30 bg-primary/10">
                        <Video size={16} className="text-primary-soft" />
                    </span>
                    <div>
                        <p className="text-xs text-muted-foreground">Lecture {id}</p>
                        <h1 className="text-base font-semibold text-foreground">{lecture.title}</h1>
                    </div>
                </div>

                {/* modules */}
                <div className="grid gap-2 p-5 sm:grid-cols-2">
                    {lecture.modules.map((module, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.04 }}
                            className="flex items-start gap-3 rounded-xl border border-border bg-foreground/[0.025] px-4 py-3"
                        >
                            <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                            <span className="text-sm leading-6 text-muted-foreground">{module}</span>
                        </motion.div>
                    ))}
                </div>
            </motion.div>

            {/* video */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15, duration: 0.5 }}
                className="overflow-hidden rounded-2xl border border-border bg-card"
            >
                <iframe
                    className="aspect-video w-full"
                    src={embedUrl}
                    title={lecture.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    allowFullScreen
                />
            </motion.div>
        </div>
    )
}

const Lecture = () => (
    <Suspense fallback={<LectureSkeleton />}>
        <Page />
    </Suspense>
)

export default Lecture
