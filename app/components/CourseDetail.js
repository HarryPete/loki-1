'use client'

import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { Button } from '@/app/components/fints/Button'
import { AnimatePresence, animate, motion, useInView, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import {
    ArrowUpRight,
    ChevronDown,
    Clock3,
    Layers3,
    PlayCircle,
    Target,
} from 'lucide-react'

export const details = [
    { id: 1, header: 11, detail: 'Weeks', icon: Clock3 },
    { id: 2, header: 32, detail: 'Sessions', icon: Layers3 },
    { id: 3, header: 17, detail: 'Learning sessions', icon: PlayCircle },
    { id: 4, header: 15, detail: 'Practice sessions', icon: Target },
]

const Count = ({ to, run }) => {
    const reduce = useReducedMotion()
    const [n, setN] = useState(0)

    useEffect(() => {
        if (!run) return
        if (reduce) return setN(to)
        const c = animate(0, to, {
            duration: 1.4,
            ease: [0.16, 1, 0.3, 1],
            onUpdate: (v) => setN(Math.round(v)),
        })
        return () => c.stop()
    }, [run, to, reduce])

    return <>{n}</>
}

const Metric = ({ data, index }) => {
    const ref = useRef(null)
    const inView = useInView(ref, { once: true, margin: '-60px' })
    const Icon = data.icon

    return (
        <motion.div
            ref={ref}
            initial={{ opacity: 0, y: 15 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: index * 0.07, duration: 0.5 }}
            className="group relative overflow-hidden px-5 py-7 transition-colors hover:bg-foreground/[0.025] sm:px-7 sm:py-9"
        >
            <span className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-primary to-transparent transition-transform duration-500 group-hover:scale-x-100" />

            <span className="flex size-9 items-center justify-center rounded-lg border border-border bg-foreground/[0.04] text-primary-soft transition-colors group-hover:border-primary/40 group-hover:bg-primary/15">
                <Icon size={16} />
            </span>

            <p className="mt-6 text-4xl font-semibold tracking-[-0.04em] tabular-nums text-foreground sm:text-5xl">
                <Count to={data.header} run={inView} />
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{data.detail}</p>
        </motion.div>
    )
}

const CourseDetail = ({ course, level }) => {
    const router = useRouter()
    const reduce = useReducedMotion()
    const [openLecture, setOpenLecture] = useState(0)

    const heroRef = useRef(null)
    const heroInView = useInView(heroRef, { margin: '0px 0px -20% 0px' })

    const lectures = course?.lectures ?? []

    const handleClick = () => {
        localStorage.setItem('selectedCourse', course.id)
        router.push('/cart')
    }

    return (
        <div className="relative text-foreground">
            {/* HERO */}
            <section ref={heroRef} className="border-b border-border">
                <div className="grid items-center gap-12 py-12 lg:min-h-[34rem] lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-16">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
                        className="max-w-2xl"
                    >
                        <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-border bg-foreground/[0.04] px-4 py-1.5 text-xs text-muted-foreground sm:text-sm">
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
                                <span className="relative inline-flex size-2 rounded-full bg-primary" />
                            </span>
                            FINTS professional learning
                        </p>

                        <h1 className="text-4xl font-semibold leading-[1] tracking-[-0.05em] text-foreground sm:text-5xl md:text-6xl lg:text-7xl">
                            {course.title}
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                            Build practical compliance expertise through
                            structured learning, real-world scenarios and
                            hands-on practice.
                        </p>

                        {level === 'visitor' && (
                            <div className="mt-8">
                                <Button onClick={handleClick} arrow>
                                    Join now
                                </Button>
                            </div>
                        )}
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20, scale: 0.97 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        transition={{ delay: 0.15, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
                        className="relative"
                    >
                        <div className="absolute -inset-10 rounded-full bg-primary/[0.10] blur-[6rem]" />

                        <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card">
                            <div className="relative aspect-[16/10] overflow-hidden">
                                <Image
                                    src={course.imageURL}
                                    alt={course.title}
                                    fill
                                    priority
                                    sizes="(min-width: 1024px) 55vw, 100vw"
                                    className="object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
                                <div className="absolute inset-0 bg-gradient-to-r from-background/40 via-transparent to-transparent" />

                                {/* scan line — kept as concrete hex for framer-motion color interpolation */}
                                {!reduce && (
                                    <motion.div
                                        initial={{ top: '0%' }}
                                        animate={{ top: ['0%', '100%'] }}
                                        transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
                                        className="absolute inset-x-0 h-16 -translate-y-full bg-gradient-to-b from-transparent to-primary/25"
                                    >
                                        <span className="absolute inset-x-0 bottom-0 h-px bg-primary shadow-glow-sm" />
                                    </motion.div>
                                )}

                                <span className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-border bg-background/70 px-3.5 py-1.5 text-xs text-muted-foreground backdrop-blur-md">
                                    <span className="size-1.5 rounded-full bg-primary shadow-glow-sm" />
                                    Professional certification
                                </span>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* METRICS */}
            <section className="border-b border-border">
                <div className="grid grid-cols-2 divide-x divide-y divide-border sm:grid-cols-4 sm:divide-y-0">
                    {details.map((data, index) => (
                        <Metric key={data.id} data={data} index={index} />
                    ))}
                </div>
            </section>

            {/* CURRICULUM */}
            <section className="relative py-16 sm:py-20 md:py-24">
                <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                        background: 'radial-gradient(40% 35% at 50% 50%, hsl(var(--primary) / 0.06), transparent 70%)',
                    }}
                />

                <div className="relative">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.7 }}
                    >
                        <p className="mb-5 inline-flex items-center gap-2.5 rounded-full border border-border bg-foreground/[0.04] px-4 py-1.5 text-xs text-muted-foreground sm:text-sm">
                            <span className="relative flex size-2">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60 motion-reduce:hidden" />
                                <span className="relative inline-flex size-2 rounded-full bg-primary" />
                            </span>
                            Course curriculum
                        </p>

                        <h2 className="max-w-3xl text-3xl font-medium leading-tight tracking-[-0.04em] text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
                            Learn the theory.
                            <br />
                            <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">
                                Practice the real thing.
                            </span>
                        </h2>

                        <p className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
                            Work through every session and module at your own pace.
                        </p>
                    </motion.div>

                    <div className="mt-12 space-y-3 sm:mt-14">
                        {lectures.map((lecture, index) => {
                            const isOpen = openLecture === index
                            const panelId = `lecture-panel-${index}`

                            return (
                                <motion.div
                                    key={index}
                                    initial={{ opacity: 0, y: 12 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: Math.min(index * 0.05, 0.4), duration: 0.45 }}
                                    className={`relative overflow-hidden rounded-2xl border transition-colors duration-300 ${
                                        isOpen
                                            ? 'border-primary/40 bg-primary/[0.05]'
                                            : 'border-border bg-foreground/[0.025] hover:border-foreground/20'
                                    }`}
                                >
                                    <motion.span
                                        initial={false}
                                        animate={{ scaleY: isOpen ? 1 : 0 }}
                                        transition={{ duration: 0.35 }}
                                        className="absolute inset-y-0 left-0 w-0.5 origin-top bg-primary shadow-glow-sm"
                                    />

                                    <button
                                        type="button"
                                        aria-expanded={isOpen}
                                        aria-controls={panelId}
                                        onClick={() => setOpenLecture(isOpen ? null : index)}
                                        className="flex w-full items-center justify-between gap-5 px-5 py-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-7 sm:py-6"
                                    >
                                        <div className="flex min-w-0 items-center gap-4 sm:gap-6">
                                            <span
                                                className={`flex size-10 shrink-0 items-center justify-center rounded-full border text-xs font-medium tabular-nums transition-colors duration-300 ${
                                                    isOpen
                                                        ? 'border-primary bg-primary text-white shadow-glow-sm'
                                                        : 'border-border bg-foreground/[0.03] text-muted-foreground'
                                                }`}
                                            >
                                                {String(index + 1).padStart(2, '0')}
                                            </span>

                                            <div className="min-w-0">
                                                <p
                                                    className={`truncate text-sm font-semibold sm:text-base ${
                                                        isOpen ? 'text-foreground' : 'text-foreground/75'
                                                    }`}
                                                >
                                                    {lecture.title}
                                                </p>
                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {lecture.modules?.length || 0} modules
                                                </p>
                                            </div>
                                        </div>

                                        <motion.span
                                            animate={{ rotate: isOpen ? 180 : 0 }}
                                            className={`flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                                isOpen
                                                    ? 'border-primary/40 bg-primary/15 text-primary-soft'
                                                    : 'border-border text-muted-foreground'
                                            }`}
                                        >
                                            <ChevronDown size={15} />
                                        </motion.span>
                                    </button>

                                    <AnimatePresence initial={false}>
                                        {isOpen && (
                                            <motion.div
                                                id={panelId}
                                                role="region"
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.3, ease: 'easeOut' }}
                                                className="overflow-hidden"
                                            >
                                                <div className="border-t border-border px-5 pb-6 pt-4 sm:px-7">
                                                    <div className="grid gap-2 sm:grid-cols-2">
                                                        {lecture.modules?.map((topic, i) => (
                                                            <motion.div
                                                                key={i}
                                                                initial={{ opacity: 0, x: -8 }}
                                                                animate={{ opacity: 1, x: 0 }}
                                                                transition={{ delay: i * 0.035 }}
                                                                className="flex items-start gap-3 rounded-xl border border-border bg-foreground/[0.025] px-4 py-3"
                                                            >
                                                                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-primary" />
                                                                <span className="text-sm leading-6 text-muted-foreground">{topic}</span>
                                                            </motion.div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* floating join bar */}
            {level === 'visitor' && (
                <AnimatePresence>
                    {!heroInView && (
                        <motion.div
                            initial={{ y: 80, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            exit={{ y: 80, opacity: 0 }}
                            transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                            className="fixed inset-x-4 bottom-4 z-40 mx-auto flex max-w-xl items-center justify-between gap-4 rounded-2xl border border-border bg-card/85 p-3 pl-5 shadow-2xl shadow-black/60 backdrop-blur-xl"
                        >
                            <p className="min-w-0 truncate text-sm font-medium text-foreground/80">{course.title}</p>
                            <Button onClick={handleClick} size="sm">
                                Join now
                            </Button>
                        </motion.div>
                    )}
                </AnimatePresence>
            )}
        </div>
    )
}

export default CourseDetail
