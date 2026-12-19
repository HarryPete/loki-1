"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Check,
  Headphones, MessageCircle, Play, RotateCcw, Users, X,
} from "lucide-react";
import { Reveal } from "@/app/components/fints/Reveal";
import { Pill } from "@/app/components/fints/Pill";
import { SectionHeading } from "@/app/components/fints/SectionHeading";

const DURATION = 7;

/* ---------------- Scene 1: live ---------------- */
const LiveScene = ({ loop, reduce }) => {
  const [speaker, setSpeaker] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setSpeaker((s) => (s + 1) % 4), 1800);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <div className="relative flex h-full items-center justify-center p-6 sm:p-10">
      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        {[0, 1, 2, 3].map((i) => {
          const on = i === speaker;
          return (
            <motion.div
              key={i}
              animate={{ scale: on ? 1.04 : 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl border bg-card transition-all duration-300 ${
                on ? "border-primary/70 shadow-glow" : "border-border"
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-foreground/[0.05] to-transparent" />
              <div className="absolute left-1/2 top-[26%] size-8 -translate-x-1/2 rounded-full bg-foreground/25 sm:size-10" />
              <div className="absolute left-1/2 top-[58%] h-full w-16 -translate-x-1/2 rounded-t-full bg-foreground/15 sm:w-20" />
              {on && (
                <div className="absolute bottom-2.5 left-2.5 flex items-end gap-0.5">
                  {[0, 1, 2, 3, 4].map((b) => (
                    <motion.span
                      key={b}
                      animate={{ height: [4, 14, 6, 12, 4] }}
                      transition={{ duration: 0.8, delay: b * 0.1, ...loop }}
                      className="w-0.5 rounded-full bg-primary"
                    />
                  ))}
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-glow-sm">
        <span className="size-1.5 animate-pulse rounded-full bg-primary-foreground" />
        Live
      </div>

      {[0, 1, 2, 3].map((i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0 }}
          animate={{ y: [0, -150], x: [0, i % 2 ? 14 : -14, 0], opacity: [0, 1, 0], scale: [0.6, 1, 0.8] }}
          transition={{ duration: 3, delay: i * 0.75, ease: "easeOut", ...loop }}
          className="absolute bottom-6 size-3 rounded-full bg-primary-soft"
          style={{ right: `${8 + i * 3}%` }}
        />
      ))}
    </div>
  );
};

/* ---------------- Scene 2: materials ---------------- */
const MaterialsScene = ({ reduce }) => {
  const [top, setTop] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setTop((t) => (t + 1) % 3), 2200);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <div className="relative h-full w-full">
      {[0, 1, 2].map((i) => {
        const order = (i - top + 3) % 3;
        return (
          <motion.div
            key={i}
            animate={{ y: order * 16 - 8, x: order * 12 - 6, scale: 1 - order * 0.05, rotate: order * -3, opacity: 1 - order * 0.25 }}
            transition={{ type: "spring", stiffness: 180, damping: 22 }}
            className="absolute left-1/2 top-1/2 h-[56%] w-[52%] -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-border bg-card p-5 shadow-2xl sm:p-7"
            style={{ zIndex: 3 - order }}
          >
            <div className="flex items-center justify-between">
              <div className="h-2 w-1/3 rounded-full bg-primary/70" />
              <motion.span
                animate={{ scale: order === 0 ? 1 : 0 }}
                transition={{ delay: order === 0 ? 0.9 : 0, type: "spring" }}
                className="flex size-6 items-center justify-center rounded-full bg-primary"
              >
                <Check size={13} className="text-primary-foreground" />
              </motion.span>
            </div>
            <div className="mt-7 space-y-4">
              <div className="h-2 w-full rounded-full bg-foreground/10" />
              <div className="relative h-2 w-4/5 rounded-full bg-foreground/10">
                <motion.div
                  animate={{ scaleX: order === 0 ? 1 : 0 }}
                  transition={{ delay: order === 0 ? 0.4 : 0, duration: 0.6, ease: "easeOut" }}
                  className="absolute inset-0 origin-left rounded-full bg-primary shadow-glow-sm"
                />
              </div>
              <div className="h-2 w-5/6 rounded-full bg-foreground/10" />
              <div className="h-2 w-2/3 rounded-full bg-foreground/10" />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

/* ---------------- Scene 3: recorded ---------------- */
const RecordedScene = ({ loop }) => (
  <div className="relative flex h-full items-center justify-center p-6">
    <div className="w-full max-w-md">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-xl bg-background">
          <div className="absolute inset-x-4 bottom-4 flex h-12 items-end gap-[3px]">
            {Array.from({ length: 36 }).map((_, i) => (
              <motion.span
                key={i}
                animate={{ height: [`${20 + ((i * 37) % 60)}%`, `${30 + ((i * 53) % 70)}%`, `${20 + ((i * 37) % 60)}%`] }}
                transition={{ duration: 1.4 + (i % 5) * 0.2, delay: i * 0.03, ease: "easeInOut", ...loop }}
                className="flex-1 rounded-full bg-foreground/15"
              />
            ))}
          </div>

          <motion.div
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 2, ...loop }}
            className="relative flex size-14 items-center justify-center rounded-full border border-primary/50 bg-primary/15 shadow-glow"
          >
            <Play className="ml-1 size-5 fill-primary text-primary" />
          </motion.div>

          <motion.div
            animate={{ opacity: [0, 0, 1, 0, 0], rotate: [0, 0, -180, -360, -360], scale: [0.8, 0.8, 1.2, 1, 0.8] }}
            transition={{ duration: 6, times: [0, 0.44, 0.5, 0.6, 1], ...loop }}
            className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-primary"
          >
            <RotateCcw size={15} className="text-primary-foreground" />
          </motion.div>
        </div>

        <div className="mt-4 flex items-center gap-3">
          <div className="relative h-1.5 flex-1 rounded-full bg-foreground/10">
            <motion.div
              animate={{ width: ["8%", "88%", "38%", "100%"] }}
              transition={{ duration: 6, times: [0, 0.45, 0.55, 1], ease: "easeInOut", ...loop }}
              className="relative h-full rounded-full bg-primary"
            >
              <span className="absolute -right-1.5 -top-1 size-3.5 rounded-full bg-foreground shadow-glow-sm" />
            </motion.div>
          </div>
          <span className="rounded-md bg-foreground/[0.06] px-1.5 py-0.5 text-[0.65rem] text-muted-foreground">1.5×</span>
        </div>
      </div>
    </div>
  </div>
);

/* ---------------- Scene 4: practice ---------------- */
const PracticeScene = ({ reduce }) => {
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setStep((s) => (s + 1) % 6), 1000);
    return () => clearInterval(id);
  }, [reduce]);

  const wrong = step === 1 || step === 2;
  const right = step >= 3 && step <= 4;

  return (
    <div className="relative flex h-full items-center justify-center p-6 sm:p-10">
      <div className="w-full max-w-sm">
        <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-foreground/10">
          <motion.div
            animate={{ width: right ? "65%" : "40%" }}
            transition={{ duration: 0.6 }}
            className="h-full rounded-full bg-primary"
          />
        </div>
        <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
          <div className="h-2 w-3/4 rounded-full bg-foreground/15" />
          <div className="mt-3 h-2 w-1/2 rounded-full bg-foreground/[0.07]" />
          <div className="mt-6 space-y-2.5">
            {["A", "B", "C", "D"].map((l, i) => {
              const isWrong = wrong && i === 1;
              const isRight = right && i === 2;
              return (
                <motion.div
                  key={l}
                  animate={isWrong ? { x: [0, -7, 7, -4, 4, 0] } : isRight ? { scale: [1, 1.04, 1] } : { x: 0, scale: 1 }}
                  transition={{ duration: 0.45 }}
                  className={`flex items-center gap-3 rounded-lg border p-3 transition-colors duration-300 ${
                    isWrong ? "border-rose-400/50 bg-rose-400/10" : isRight ? "border-emerald-400/50 bg-emerald-400/10" : "border-border bg-foreground/[0.02]"
                  }`}
                >
                  <span className="flex size-6 items-center justify-center rounded-full border border-foreground/15 text-[0.65rem] text-muted-foreground">{l}</span>
                  <span className="h-1.5 flex-1 rounded-full bg-foreground/10" />
                  {isWrong && <X size={16} className="text-rose-400" />}
                  {isRight && <Check size={16} className="text-emerald-400" />}
                </motion.div>
              );
            })}
          </div>
        </div>
        <AnimatePresence>
          {step === 4 && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: -6, scale: 1 }}
              exit={{ opacity: 0, y: -24 }}
              className="absolute right-6 top-6 rounded-full bg-emerald-400 px-3 py-1 text-sm font-semibold text-[#06201C] shadow-lg sm:right-10"
            >
              +10
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ---------------- Scene 5: community ---------------- */
const Orbit = ({ count, size, duration, reverse, loop, hot }) => (
  <motion.div
    animate={{ rotate: reverse ? -360 : 360 }}
    transition={{ duration, ease: "linear", ...loop }}
    className="absolute rounded-full border border-foreground/[0.07]"
    style={{ inset: `${(100 - size) / 2}%` }}
  >
    {Array.from({ length: count }).map((_, i) => {
      const a = (i / count) * Math.PI * 2;
      const isHot = i === hot;
      return (
        <span
          key={i}
          className={`absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border sm:size-8 ${
            isHot ? "border-primary bg-gradient-to-br from-primary to-[#7A1424] shadow-glow" : "border-foreground/15 bg-gradient-to-br from-foreground/25 to-foreground/5"
          }`}
          style={{ left: `${50 + 50 * Math.cos(a)}%`, top: `${50 + 50 * Math.sin(a)}%` }}
        />
      );
    })}
  </motion.div>
);

const Bubble = ({ className, delay, loop }) => (
  <motion.div
    animate={{ opacity: [0, 1, 1, 0], scale: [0.6, 1, 1, 0.8], y: [8, 0, 0, -6] }}
    transition={{ duration: 3.6, delay, times: [0, 0.12, 0.8, 1], ...loop }}
    className={`absolute flex items-center gap-1 rounded-2xl rounded-bl-sm border border-border bg-card px-3 py-2.5 shadow-xl ${className}`}
  >
    {[0, 1, 2].map((d) => (
      <motion.span
        key={d}
        animate={{ y: [0, -3, 0] }}
        transition={{ duration: 0.7, delay: d * 0.12, ...loop }}
        className="size-1.5 rounded-full bg-primary-soft"
      />
    ))}
  </motion.div>
);

const CommunityScene = ({ loop }) => (
  <div className="relative flex h-full items-center justify-center">
    <div className="relative size-64 sm:size-80">
      <Orbit count={5} size={100} duration={34} loop={loop} hot={1} />
      <Orbit count={3} size={62} duration={24} reverse loop={loop} hot={0} />
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          animate={{ scale: [0.4, 2.2], opacity: [0.5, 0] }}
          transition={{ duration: 3, delay: i, ease: "easeOut", ...loop }}
          className="absolute left-1/2 top-1/2 size-20 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary/50"
        />
      ))}
      <div className="absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-primary/40 bg-card shadow-glow sm:size-20">
        <MessageCircle className="size-7 text-primary" />
      </div>
      <Bubble className="-right-4 top-2 sm:-right-8" delay={0.2} loop={loop} />
      <Bubble className="-left-4 bottom-10 sm:-left-8" delay={1.6} loop={loop} />
    </div>
  </div>
);

/* ---------------- Scene 6: guidance ---------------- */
const GuidanceScene = ({ reduce }) => {
  const [clear, setClear] = useState(false);
  useEffect(() => {
    if (reduce) return;
    const id = setInterval(() => setClear((c) => !c), 2400);
    return () => clearInterval(id);
  }, [reduce]);

  return (
    <div className="relative flex h-full items-center justify-center">
      <div className="relative flex size-56 items-center justify-center sm:size-72">
        {[1, 1.45, 1.9].map((s, i) => (
          <motion.span
            key={s}
            animate={{ scale: clear ? s + 0.12 : s, opacity: clear ? 0.9 : 0.4 }}
            transition={{ duration: 0.8, delay: i * 0.08 }}
            className="absolute size-32 rounded-full border border-foreground/[0.08] sm:size-40"
            style={clear && i === 0 ? { borderColor: "hsl(var(--primary) / 0.5)" } : undefined}
          />
        ))}
        <AnimatePresence mode="wait">
          {!clear ? (
            <motion.span
              key="q"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1, filter: ["blur(9px)", "blur(15px)", "blur(9px)"], rotate: [-6, 6, -6] }}
              exit={{ opacity: 0, scale: 1.3, filter: "blur(22px)" }}
              transition={{ duration: 1.6, repeat: reduce ? 0 : Infinity }}
              className="text-8xl font-semibold text-foreground/80 sm:text-9xl"
            >
              ?
            </motion.span>
          ) : (
            <motion.div
              key="ok"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 16 }}
              className="relative flex size-24 items-center justify-center rounded-full bg-primary shadow-glow-lg sm:size-28"
            >
              <Headphones className="size-10 text-primary-foreground sm:size-12" />
              {Array.from({ length: 8 }).map((_, i) => {
                const a = (i / 8) * Math.PI * 2;
                return (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, opacity: 1 }}
                    animate={{ x: Math.cos(a) * 80, y: Math.sin(a) * 80, opacity: 0 }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                    className="absolute size-1.5 rounded-full bg-primary-soft"
                  />
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

/* ---------------- Slides ---------------- */
const slides = [
  { id: "live",      tag: "Live learning",     title: "Learn it live.",         line: "Real experts. Real cases.",         icon: Users,        Scene: LiveScene      },
  { id: "materials", tag: "Study materials",   title: "Only what counts.",      line: "All signal, zero fluff.",           icon: BookOpen,     Scene: MaterialsScene },
  { id: "recorded",  tag: "Recorded sessions", title: "Rewind. Repeat. Retain.",line: "Every session, on demand.",         icon: Play,         Scene: RecordedScene  },
  { id: "practice",  tag: "Practice",          title: "Fail here. Pass there.", line: "Mocks that feel real.",             icon: CheckCircle2, Scene: PracticeScene  },
  { id: "community", tag: "Community",         title: "Never study alone.",     line: "A network that talks back.",        icon: MessageCircle,Scene: CommunityScene },
  { id: "guidance",  tag: "Expert guidance",   title: "Stuck? Get unstuck.",    line: "Clarity, fast.",                   icon: Headphones,   Scene: GuidanceScene  },
];

const Words = ({ text }) => (
  <h3 className="flex flex-wrap gap-x-[0.28em] text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
    {text.split(" ").map((w, i) => (
      <span key={i} className="overflow-hidden pb-1">
        <motion.span
          initial={{ y: "110%" }}
          animate={{ y: 0 }}
          transition={{ delay: 0.1 + i * 0.09, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          {w}
        </motion.span>
      </span>
    ))}
  </h3>
);

const CourseBenefits = () => {
  const reduce = useReducedMotion();
  const loop = reduce ? {} : { repeat: Infinity };
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);

  const go = (i) => {
    setDirection(i > active || (active === slides.length - 1 && i === 0) ? 1 : -1);
    setActive((i + slides.length) % slides.length);
  };

  useEffect(() => {
    if (reduce) return;
    const t = setTimeout(() => go(active + 1), DURATION * 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, reduce]);

  const slide = slides[active];
  const Icon = slide.icon;
  const Scene = slide.Scene;

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(50% 40% at 80% 40%, hsl(var(--primary) / 0.08), transparent 70%)",
        }}
      />

      <div className="page-container relative">
        <Reveal className="mb-10 sm:mb-12 md:mb-14">
          <SectionHeading
            pill={<Pill>The FINTS experience</Pill>}
            title="More than a course."
            highlight="A system built around you."
          />
        </Reveal>

        <div className="relative overflow-hidden rounded-[1.75rem] border border-border bg-card">
          <div className="relative grid min-h-[34rem] grid-cols-1 lg:grid-cols-[0.8fr_1.2fr]">
            {/* left: headline + controls */}
            <div className="relative z-10 flex flex-col justify-between border-b border-border p-6 sm:p-8 md:p-10 lg:border-b-0 lg:border-r lg:p-12">
              <AnimatePresence mode="wait">
                <motion.div key={slide.id} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                  <div className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-border bg-foreground/[0.04] py-1.5 pl-1.5 pr-4 text-xs text-muted-foreground">
                    <span className="flex size-6 items-center justify-center rounded-full bg-primary/20 text-primary-soft">
                      <Icon size={13} />
                    </span>
                    {slide.tag}
                  </div>
                  <Words text={slide.title} />
                  <motion.p
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-5 text-base text-muted-foreground sm:text-lg"
                  >
                    {slide.line}
                  </motion.p>
                </motion.div>
              </AnimatePresence>

              <div className="mt-10">
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-sm tabular-nums text-muted-foreground">
                    <span className="text-foreground">{active + 1}</span> / {slides.length}
                  </span>
                  <div className="flex gap-2">
                    {[["Previous", ArrowLeft, () => go(active - 1)], ["Next", ArrowRight, () => go(active + 1)]].map(([label, Btn, fn]) => (
                      <button
                        key={label}
                        onClick={fn}
                        aria-label={label}
                        className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground outline-none transition-all hover:border-primary/50 hover:bg-primary/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <Btn className="size-4" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-1.5">
                  {slides.map((s, i) => (
                    <button
                      key={s.id}
                      onClick={() => go(i)}
                      aria-label={`Go to ${s.tag}`}
                      className="h-1 flex-1 overflow-hidden rounded-full bg-foreground/10 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      {i === active ? (
                        <motion.span
                          key={`fill-${active}`}
                          initial={{ width: reduce ? "100%" : "0%" }}
                          animate={{ width: "100%" }}
                          transition={{ duration: DURATION, ease: "linear" }}
                          className="block h-full bg-primary"
                        />
                      ) : (
                        <span className="block h-full bg-primary/60" style={{ width: i < active ? "100%" : "0%" }} />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* right: animated scene */}
            <div className="relative min-h-[24rem] overflow-hidden sm:min-h-[30rem] lg:min-h-full">
              <div
                className="absolute inset-0"
                style={{ background: "radial-gradient(circle at 50% 50%, hsl(var(--primary) / 0.14), transparent 55%)" }}
              />
              <div
                className="absolute inset-0 opacity-[0.12]"
                style={{
                  backgroundImage: "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
                  backgroundSize: "3rem 3rem",
                  maskImage: "radial-gradient(circle at 50% 50%, black, transparent 70%)",
                  WebkitMaskImage: "radial-gradient(circle at 50% 50%, black, transparent 70%)",
                }}
              />
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={slide.id}
                  initial={{ opacity: 0, x: direction * 50, scale: 0.97 }}
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={{ opacity: 0, x: direction * -50, scale: 0.97 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Scene loop={loop} reduce={reduce} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CourseBenefits;
