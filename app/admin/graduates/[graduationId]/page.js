'use client'

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import axios from 'axios'
import Image from 'next/image'
import { useSearchParams } from 'next/navigation'
import { toPng } from 'html-to-image'
import { toast } from 'sonner'
import { motion } from 'framer-motion'
import { Download, Loader2 } from 'lucide-react'
import { ErrorState, Skeleton } from '@/app/components/fints/index'

import logo from '@/assets/fints.png'
import trophy from '@/assets/trophy.png'

const POSTER_WIDTH = 1080

function normalizeCountry(str) {
    if (!str) return ''
    return str
        .trim()
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase())
}

const GradSkeleton = () => (
    <div className="mx-auto max-w-5xl space-y-5" aria-busy="true" aria-label="Loading results">
        <Skeleton className="h-12 w-72 rounded-full" />
        <Skeleton className="h-[36rem] rounded-3xl" />
    </div>
)

const Page = () => {
    const [isLoading, setIsLoading] = useState(true)
    const [failed, setFailed] = useState(false)
    const [graduates, setGraduates] = useState(null)
    const [isExporting, setIsExporting] = useState(false)

    const params = useSearchParams()
    const graduationId = params.get('graduationId')

    const posterRef = useRef(null) // the exact node that becomes the PNG
    const stageRef = useRef(null)
    const [scale, setScale] = useState(1)
    const [posterHeight, setPosterHeight] = useState(0)

    const getGraduates = useCallback(async () => {
        if (!graduationId) {
            setFailed(true)
            setIsLoading(false)
            return
        }
        try {
            const { data } = await axios.get(`/api/graduates/${graduationId}`)

            // group by country, order countries A to Z, keep people within a country in their original order
            const byCountry = (data.enrollments ?? []).reduce((acc, enrollment) => {
                const country = normalizeCountry(enrollment.user?.country)
                ;(acc[country] ||= []).push(enrollment)
                return acc
            }, {})

            const enrollments = Object.entries(byCountry)
                .sort(([a], [b]) => a.localeCompare(b))
                .flatMap(([, list]) => list)

            setGraduates({ ...data, enrollments })
            setFailed(false)
        } catch (error) {
            setFailed(true)
            toast.error(error?.response?.data?.message || error?.message || 'Unable to load graduates')
        } finally {
            setIsLoading(false)
        }
    }, [graduationId])

    useEffect(() => {
        getGraduates()
    }, [getGraduates])

    // scale the fixed-width poster to fit the screen for preview; the export always uses the full size
    useEffect(() => {
        if (!graduates || !stageRef.current || !posterRef.current) return

        const fit = () => {
            const available = stageRef.current.clientWidth
            setScale(Math.min(1, available / POSTER_WIDTH))
            setPosterHeight(posterRef.current.offsetHeight)
        }

        fit()
        const ro = new ResizeObserver(fit)
        ro.observe(stageRef.current)
        ro.observe(posterRef.current)
        return () => ro.disconnect()
    }, [graduates])

    const people = graduates?.enrollments ?? []
    const countries = useMemo(
        () => new Set(people.map((p) => normalizeCountry(p.user?.country)).filter(Boolean)).size,
        [people]
    )

    const downloadScores = async () => {
        if (!posterRef.current || isExporting) return
        try {
            setIsExporting(true)
            const dataUrl = await toPng(posterRef.current, {
                cacheBust: true,
                pixelRatio: 2,
                backgroundColor: '#08090D',
            })
            const link = document.createElement('a')
            link.download = `${graduates.course.id}-graduates-${graduates.month}-${graduates.year}.png`
            link.href = dataUrl
            link.click()
        } catch (error) {
            toast.error(error?.message || 'Unable to create the image')
        } finally {
            setIsExporting(false)
        }
    }

    if (isLoading) return <GradSkeleton />

    if (failed || !graduates) {
        return (
            <ErrorState
                title="Couldn't load these results"
                onRetry={graduationId ? () => { setIsLoading(true); getGraduates() } : undefined}
            />
        )
    }

    return (
        <div className="mx-auto w-full max-w-[90rem] space-y-6 text-foreground">
            {/* page controls (not part of the exported image) */}
            <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"
            >
                <div>
                    <p className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-border bg-foreground/[0.04] px-4 py-1.5 text-xs text-muted-foreground sm:text-sm">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
                            <span className="relative inline-flex size-2 rounded-full bg-primary" />
                        </span>
                        Graduation results
                    </p>
                    <h1 className="text-h3">
                        {graduates.course.id.toUpperCase()}{' '}
                        <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">
                            {graduates.month} {graduates.year}
                        </span>
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground/60">
                        Preview of the shareable image. Download saves it at full size.
                    </p>
                </div>

                <button
                    onClick={downloadScores}
                    disabled={isExporting}
                    className="group inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-white outline-none transition-all hover:brightness-90 hover:shadow-glow focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
                >
                    {isExporting ? <Loader2 size={16} className="animate-spin" /> : <Download size={16} />}
                    {isExporting ? 'Creating image' : 'Download PNG'}
                </button>
            </motion.div>

            {/* scaled preview stage */}
            <div ref={stageRef} className="w-full">
                <div style={{ height: posterHeight * scale }} className="relative">
                    <div
                        style={{ width: POSTER_WIDTH, transform: `scale(${scale})`, transformOrigin: 'top left' }}
                        className="absolute left-0 top-0"
                    >
                        {/*
                            Everything inside this node is exported. It avoids blur, backdrop-filter and
                            box-shadow glows, which html-to-image does not reproduce reliably.
                        */}
                        <div
                            ref={posterRef}
                            className="relative overflow-hidden"
                            style={{
                                width: POSTER_WIDTH,
                                padding: 56,
                                background:
                                    'radial-gradient(70% 45% at 85% 0%, rgba(215,45,67,0.28), transparent 70%), radial-gradient(50% 35% at 0% 100%, rgba(215,45,67,0.14), transparent 70%), #08090D',
                            }}
                        >
                            {/* faint grid */}
                            <div
                                className="absolute inset-0"
                                style={{
                                    opacity: 0.5,
                                    backgroundImage:
                                        'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
                                    backgroundSize: '56px 56px',
                                }}
                            />

                            <div className="relative">
                                {/* top bar */}
                                <div className="flex items-center justify-between">
                                    <Image className="h-11 w-auto" src={logo} alt="FINTS AML" priority />
                                    <Image className="h-14 w-auto" src={trophy} alt="" priority />
                                </div>

                                {/* title */}
                                <div className="mt-12">
                                    <p
                                        className="inline-flex items-center gap-2.5 rounded-full px-4 py-1.5 text-sm"
                                        style={{
                                            border: '1px solid rgba(255,255,255,0.12)',
                                            background: 'rgba(255,255,255,0.05)',
                                            color: 'rgba(255,255,255,0.65)',
                                        }}
                                    >
                                        <span className="size-2 rounded-full bg-[#D72D43]" />
                                        {graduates.course.id.toUpperCase()} results · {graduates.month}, {graduates.year}
                                    </p>

                                    <h2
                                        className="mt-6 font-semibold leading-[0.95] text-white"
                                        style={{ fontSize: 84, letterSpacing: '-0.05em' }}
                                    >
                                        Congratulations,
                                        <br />
                                        <span style={{ color: '#D72D43' }}>graduates.</span>
                                    </h2>

                                    <div className="mt-8 flex gap-3">
                                        {[
                                            [people.length, people.length === 1 ? 'graduate' : 'graduates'],
                                            [countries, countries === 1 ? 'country' : 'countries'],
                                        ].map(([n, label]) => (
                                            <span
                                                key={label}
                                                className="rounded-full px-5 py-2 text-base"
                                                style={{
                                                    border: '1px solid rgba(215,45,67,0.35)',
                                                    background: 'rgba(215,45,67,0.12)',
                                                    color: '#FF8794',
                                                }}
                                            >
                                                <strong className="font-semibold text-white">{n}</strong> {label}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                {/* graduates: down the left column first, then continue down the right */}
                                <div
                                    className="mt-12 grid gap-3"
                                    style={{
                                        gridTemplateColumns: '1fr 1fr',
                                        gridTemplateRows: `repeat(${Math.max(1, Math.ceil(people.length / 2))}, auto)`,
                                        gridAutoFlow: 'column',
                                    }}
                                >
                                    {people.map((p, i) => (
                                        <div
                                            key={p._id}
                                            className="flex items-center gap-4 rounded-2xl px-4 py-3.5"
                                            style={{
                                                border: '1px solid rgba(255,255,255,0.09)',
                                                background: 'rgba(255,255,255,0.04)',
                                            }}
                                        >
                                            <span
                                                className="flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-semibold tabular-nums text-white"
                                                style={{ background: '#D72D43' }}
                                            >
                                                {i + 1}
                                            </span>

                                            <div className="min-w-0">
                                                <p className="truncate text-lg font-medium text-white">
                                                    {normalizeCountry(p?.user?.name) || '—'}
                                                </p>
                                                <p className="truncate text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>
                                                    {normalizeCountry(p?.user?.country) || '—'}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* footer */}
                                <div
                                    className="mt-12 flex items-center justify-between pt-6 text-base"
                                    style={{ borderTop: '1px solid rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.45)' }}
                                >
                                    <span>Financial crime compliance education</span>
                                    <span style={{ color: '#FF8794' }}>www.fintsaml.com</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

const Graduates = () => (
    <Suspense fallback={<GradSkeleton />}>
        <Page />
    </Suspense>
)

export default Graduates