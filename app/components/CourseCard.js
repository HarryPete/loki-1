"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

const SKIP = new Set(['and', '&', 'the', 'of', 'in', 'for', 'a', 'an', 'to', 'with', 'simulation', 'training', 'next-generation', 'expert'])

const getInitials = (title) => {
    const words = title.split(/[\s\-]+/).filter(w => !SKIP.has(w.toLowerCase()))
    return words.slice(0, 3).map(w => w[0].toUpperCase()).join('')
}

// Deterministic index from string — used to pick a tile variant
const getVariant = (str) => {
    let h = 0
    for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) & 0xffff
    return h % 4
}

// Tile styles expressed as Tailwind classes — all use design tokens
const TILE_VARIANTS = [
    { bgClass: 'bg-primary/10',       textClass: 'text-primary',          glowOpacity: '0.25' },
    { bgClass: 'bg-primary/[0.07]',   textClass: 'text-primary/80',       glowOpacity: '0.18' },
    { bgClass: 'bg-primary/[0.13]',   textClass: 'text-primary/90',       glowOpacity: '0.22' },
    { bgClass: 'bg-primary/[0.08]',   textClass: 'text-primary/70',       glowOpacity: '0.20' },
]

const CourseCard = ({ level, course }) => {
    const initials = getInitials(course.title)
    const variant = TILE_VARIANTS[getVariant(course.id ?? course.title)]

    return (
        <Link
            href={level === "admin" ? `/admin/courses/${course.id}` : `/courses/${course.id}`}
            className="group block h-full"
        >
            <motion.div
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="relative h-full"
            >
                <div className="relative h-full min-h-[300px] overflow-hidden rounded-[1.35rem] border border-border bg-card p-6 transition-all duration-500 group-hover:border-primary/30 group-hover:shadow-glow-sm">
                    {/* Top accent line */}
                    <div className="absolute left-0 right-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-primary/20 opacity-80" />

                    {/* Hover glow */}
                    <div className="pointer-events-none absolute -right-20 -top-20 size-48 rounded-full bg-primary/[0.045] blur-[65px] opacity-0 transition-opacity duration-500 group-hover:opacity-100" />

                    {/* Monogram tile */}
                    <div className={`relative flex h-[160px] w-full items-center justify-center overflow-hidden rounded-xl border border-primary/10 transition-all duration-500 group-hover:border-primary/25 ${variant.bgClass}`}>
                        {/* grid pattern */}
                        <div
                            className="pointer-events-none absolute inset-0 opacity-[0.06]"
                            style={{
                                backgroundImage: 'linear-gradient(hsl(var(--primary)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--primary)) 1px, transparent 1px)',
                                backgroundSize: '28px 28px',
                            }}
                        />
                        {/* radial glow */}
                        <div
                            className="pointer-events-none absolute inset-0 opacity-50 transition-opacity duration-500 group-hover:opacity-80"
                            style={{ background: `radial-gradient(ellipse at center, hsl(var(--primary) / ${variant.glowOpacity}), transparent 70%)` }}
                        />
                        {/* initials */}
                        <span
                            className="relative z-10 select-none font-bold tracking-tight text-white transition-all duration-500 group-hover:scale-105 group-hover:text-primary"
                            style={{
                                fontSize: initials.length > 2 ? '2.4rem' : '3rem',
                                textShadow: `0 0 28px hsl(var(--primary) / 0.4)`,
                            }}
                        >
                            {initials}
                        </span>
                    </div>

                    {/* Content */}
                    <div className="relative mt-6 flex items-end justify-between gap-4">
                        <div className="min-w-0">
                            <p className="mb-2 bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-[0.55rem] font-medium uppercase tracking-[0.25em] text-transparent">
                                {course.level ?? "FINTS Academy"}
                            </p>
                            <h3 className="text-base font-medium leading-tight tracking-[-0.025em] text-foreground/85 transition-colors duration-300 group-hover:text-foreground">
                                {course.title}
                            </h3>
                        </div>

                        <div className="flex size-9 shrink-0 items-center justify-center rounded-full border border-border bg-foreground/[0.015] transition-all duration-500 group-hover:border-primary/25 group-hover:bg-primary/[0.06]">
                            <ArrowUpRight
                                size={16}
                                strokeWidth={1.35}
                                className="text-foreground/25 transition-all duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary-soft"
                            />
                        </div>
                    </div>
                </div>
            </motion.div>
        </Link>
    );
};

export default CourseCard;
