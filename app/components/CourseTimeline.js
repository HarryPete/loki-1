"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BookOpen, ShieldCheck, Target, BarChart3, RefreshCw } from "lucide-react";
import { Reveal } from "@/app/components/fints/Reveal";
import { Pill } from "@/app/components/fints/Pill";
import { SectionHeading } from "@/app/components/fints/SectionHeading";
import { CountUp } from "@/app/components/fints/CountUp";

const STEP_SECONDS = 4.5;

const stages = [
  { label: "Foundation",  title: "Start solid.",      line: "Core concepts and key regulators.",          icon: BookOpen   },
  { label: "Regulations", title: "Know the rules.",   line: "Laws, typologies and evasion tactics.",      icon: ShieldCheck },
  { label: "Practice",    title: "Put it to work.",   line: "Cases, scenarios and quizzes.",              icon: Target     },
  { label: "Mock tests",  title: "Take the test.",    line: "Full-length mocks, sharp analysis.",         icon: BarChart3  },
  { label: "Mastery",     title: "Finish strong.",    line: "High-weightage topics and timing.",          icon: RefreshCw  },
];

const Words = ({ text }) => (
  <h3 className="flex flex-wrap gap-x-[0.26em] text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
    {text.split(" ").map((w, i) => (
      <span key={i} className="overflow-hidden pb-1">
        <motion.span
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ delay: 0.05 + i * 0.09, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          {w}
        </motion.span>
      </span>
    ))}
  </h3>
);

const Ring = ({ value, done }) => (
  <div className="relative size-36 shrink-0 sm:size-44">
    <svg viewBox="0 0 140 140" className="size-full">
      <defs>
        <linearGradient id="ring-grad" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(var(--primary-soft))" />
        </linearGradient>
      </defs>
      <circle cx="70" cy="70" r="58" fill="none" stroke="hsl(var(--foreground) / 0.08)" strokeWidth="8" />
      <g transform="rotate(-90 70 70)">
        <motion.circle
          cx="70" cy="70" r="58"
          fill="none"
          stroke="url(#ring-grad)"
          strokeWidth="8"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: value }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          style={{ filter: "drop-shadow(0 0 6px hsl(var(--primary) / 0.7))" }}
        />
      </g>
    </svg>

    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <p className="text-4xl font-semibold tabular-nums text-foreground sm:text-5xl">
        <CountUp value={Math.round(value * 100)} run />
        <span className="text-xl text-primary sm:text-2xl">%</span>
      </p>
      <p className="mt-0.5 text-xs text-muted-foreground">exam ready</p>
    </div>

    {done &&
      Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(a) * 90, y: Math.sin(a) * 90, opacity: 0, scale: 0.4 }}
            transition={{ duration: 1, delay: 0.7, ease: "easeOut" }}
            className="absolute left-1/2 top-1/2 size-1.5 rounded-full bg-primary-soft"
          />
        );
      })}
  </div>
);

const CourseTimeline = () => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const last = stages.length - 1;

  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % stages.length), STEP_SECONDS * 1000);
    return () => clearTimeout(t);
  }, [active, reduce]);

  const stage = stages[active];
  const Icon = stage.icon;

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(45% 40% at 50% 70%, hsl(var(--primary) / 0.08), transparent 70%)",
        }}
      />

      <div className="page-container relative">
        <Reveal className="mb-12 sm:mb-14">
          <SectionHeading
            pill={<Pill>Your learning journey</Pill>}
            title="From foundation"
            highlight="to certification."
            description="Five stages. One certificate."
          />
        </Reveal>

        {/* path */}
        <div className="relative mt-12 sm:mt-14 md:mt-16">
          <div className="absolute left-[10%] right-[10%] top-6 h-px bg-foreground/10 sm:top-7">
            <motion.div
              animate={{ width: `${(active / last) * 100}%` }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="relative h-px bg-gradient-to-r from-primary/60 to-primary shadow-[0_0_12px_hsl(var(--primary)/0.8)]"
            >
              <span className="absolute -right-1.5 -top-[5px] size-2.5 rounded-full bg-foreground shadow-[0_0_14px_3px_hsl(var(--primary))]" />
            </motion.div>
          </div>

          <div className="relative grid grid-cols-5">
            {stages.map((s, i) => {
              const NodeIcon = s.icon;
              const on = i === active;
              const done = i < active;
              return (
                <button
                  key={s.label}
                  onClick={() => setActive(i)}
                  onMouseEnter={() => setActive(i)}
                  aria-label={s.label}
                  aria-current={on}
                  className="group flex flex-col items-center gap-3 outline-none"
                >
                  <span className="relative">
                    {on && !reduce && (
                      <>
                        <span className="absolute inset-0 animate-ping rounded-full bg-primary/50" />
                        <span className="absolute -inset-2 rounded-full border border-primary/30" />
                      </>
                    )}
                    <motion.span
                      animate={{ scale: on ? 1.1 : 1 }}
                      transition={{ type: "spring", stiffness: 300, damping: 18 }}
                      className={`relative flex size-12 items-center justify-center rounded-full border transition-colors duration-300 group-focus-visible:ring-2 group-focus-visible:ring-ring sm:size-14 ${
                        on
                          ? "border-primary bg-primary shadow-glow"
                          : done
                          ? "border-primary/50 bg-primary/10"
                          : "border-foreground/12 bg-background group-hover:border-foreground/30"
                      }`}
                    >
                      <NodeIcon
                        className={`size-5 transition-colors duration-300 ${
                          on ? "text-primary-foreground" : done ? "text-primary-soft" : "text-foreground/35"
                        }`}
                      />
                    </motion.span>
                  </span>
                  <span
                    className={`hidden text-sm transition-colors duration-300 sm:block ${
                      on ? "font-medium text-foreground" : done ? "text-muted-foreground" : "text-foreground/35"
                    }`}
                  >
                    {s.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* stage panel */}
        <div className="relative mt-10 overflow-hidden rounded-3xl border border-border bg-foreground/[0.025] p-6 sm:mt-12 sm:p-8 md:p-10">
          <Icon
            className="pointer-events-none absolute -bottom-10 -right-6 size-64 text-primary/[0.05]"
            strokeWidth={1}
          />

          <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={stage.label}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="max-w-lg"
              >
                <p className="mb-4 text-sm text-primary-soft">{stage.label}</p>
                <Words text={stage.title} />
                <motion.p
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45 }}
                  className="mt-4 text-base text-muted-foreground sm:text-lg"
                >
                  {stage.line}
                </motion.p>
              </motion.div>
            </AnimatePresence>

            <Ring value={(active + 1) / stages.length} done={active === last} />
          </div>

          <div className="absolute inset-x-0 bottom-0 h-0.5 bg-foreground/[0.06]">
            <motion.span
              key={active}
              initial={{ width: reduce ? "100%" : "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: STEP_SECONDS, ease: "linear" }}
              className="block h-full bg-primary"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default CourseTimeline;
