"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import logo from "@/assets/fints.png";

/* ─── orbit config ───────────────────────────────────────────── */
const ORBITS = [
    {
        r: 56, dur: 2.8, dir: 1,
        dots: [
            { angle: 0,   size: 6, opacity: 1,   glow: true  },
            { angle: 180, size: 3, opacity: 0.35, glow: false },
        ],
    },
    {
        r: 88, dur: 4.5, dir: -1,
        dots: [
            { angle: 0,   size: 5, opacity: 0.85, glow: true  },
            { angle: 120, size: 3, opacity: 0.4,  glow: false },
            { angle: 240, size: 2, opacity: 0.2,  glow: false },
        ],
    },
    {
        r: 118, dur: 7, dir: 1,
        dots: [
            { angle: 0,   size: 6, opacity: 0.7,  glow: true  },
            { angle: 150, size: 4, opacity: 0.35, glow: false },
            { angle: 300, size: 2, opacity: 0.18, glow: false },
        ],
    },
];

/* ── comet tail: several fading dots trailing behind ─────────── */
const TAIL_STEPS = 6;

const CometDot = ({ r, size, opacity, glow, tailIndex }) => {
    const trailOpacity = opacity * (1 - tailIndex / TAIL_STEPS) * 0.55;
    const trailSize    = Math.max(size * (1 - tailIndex * 0.12), 1);
    return (
        <div
            style={{
                position: "absolute",
                top: "50%",
                left: "50%",
                width: trailSize,
                height: trailSize,
                marginTop: -trailSize / 2,
                marginLeft: -trailSize / 2,
                transform: `translateX(${r}px)`,
                borderRadius: "50%",
                background: "hsl(var(--primary))",
                opacity: trailOpacity,
                boxShadow: glow && tailIndex === 0
                    ? "0 0 8px 3px hsl(var(--primary) / 0.6)"
                    : "none",
            }}
        />
    );
};

const OrbitRing = ({ r, dur, dir, dots }) => (
    <>
        {/* track */}
        <div
            style={{
                position: "absolute",
                inset: `calc(50% - ${r}px)`,
                width: r * 2,
                height: r * 2,
                borderRadius: "50%",
                border: "1px dashed hsl(var(--border))",
                opacity: 0.6,
            }}
        />

        {/* dots */}
        {dots.map((dot, di) => (
            <motion.div
                key={di}
                style={{
                    position: "absolute",
                    inset: 0,
                    rotate: dot.angle,
                }}
                animate={{ rotate: [dot.angle, dot.angle + dir * 360] }}
                transition={{ duration: dur, repeat: Infinity, ease: "linear" }}
            >
                {/* head dot */}
                <CometDot r={r} size={dot.size} opacity={dot.opacity} glow={dot.glow} tailIndex={0} />

                {/* tail */}
                {dot.glow && Array.from({ length: TAIL_STEPS }).map((_, ti) => (
                    <motion.div
                        key={ti}
                        style={{
                            position: "absolute",
                            inset: 0,
                            rotate: -(ti + 1) * (dir * 7),
                        }}
                    >
                        <CometDot r={r} size={dot.size} opacity={dot.opacity} glow={false} tailIndex={ti + 1} />
                    </motion.div>
                ))}
            </motion.div>
        ))}
    </>
);

/* ── pulse ring ──────────────────────────────────────────────── */
const PulseRing = ({ r, delay }) => (
    <motion.div
        style={{
            position: "absolute",
            inset: `calc(50% - ${r}px)`,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            border: "1px solid hsl(var(--primary))",
        }}
        initial={{ opacity: 0.5, scale: 1 }}
        animate={{ opacity: 0, scale: 1.18 }}
        transition={{ duration: 2.4, delay, repeat: Infinity, ease: "easeOut" }}
    />
);

/* ── word cycle ──────────────────────────────────────────────── */
const WORDS = [
    "workspace", "dashboard", "assessments", "progress",
    "sessions", "mock tests", "certifications", "courses",
    "enrollments", "community",
];

const WordCycle = () => (
    <div className="overflow-hidden h-5">
        <motion.div
            animate={{ y: [`0%`, `${-100 * WORDS.length}%`] }}
            transition={{ duration: WORDS.length * 1.6, repeat: Infinity, ease: "linear" }}
        >
            {[...WORDS, WORDS[0]].map((w, i) => (
                <p key={i} className="h-5 text-xs text-primary-soft">{w}</p>
            ))}
        </motion.div>
    </div>
);

/* ── main loader ─────────────────────────────────────────────── */
const WorkspaceLoader = () => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background"
    >
        {/* orbit stage */}
        <div className="relative" style={{ width: 280, height: 280 }}>
            {ORBITS.map((o, i) => (
                <OrbitRing key={i} {...o} />
            ))}

            {ORBITS.map((o, i) => (
                <PulseRing key={i} r={o.r} delay={i * 0.65} />
            ))}

            {/* centre logo */}
            <div className="absolute inset-0 flex items-center justify-center">
                <motion.div
                    animate={{ scale: [1, 1.07, 1], opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                >
                    <Image src={logo} alt="FINTS" className="h-10 w-auto" priority />
                </motion.div>
            </div>
        </div>

        {/* label */}
        <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
            <span>Loading your</span>
            <WordCycle />
        </div>

        {/* progress bar */}
        <div className="mt-5 h-px w-40 overflow-hidden rounded-full bg-border">
            <motion.div
                className="h-full rounded-full bg-gradient-to-r from-primary to-primary-soft"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
            />
        </div>
    </motion.div>
);

export default WorkspaceLoader;
