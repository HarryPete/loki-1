"use client";

import { IconArrowLeft, IconArrowRight, IconQuote } from "@tabler/icons-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";

/* Accent #D72D43 · hover #E5485D · soft #FF8794 */

const AUTOPLAY_MS = 5000;

const Heading = () => (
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
      FINTS community
    </p>

    <h2 className="max-w-3xl text-3xl font-medium leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl lg:text-6xl">
      Built on learning.
      <br />
      <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">
        Proven by achievers.
      </span>
    </h2>
  </motion.div>
);

/* Quote that resolves word by word, blur to sharp */
const QuoteText = ({ text }) => {
  const words = String(text ?? "").split(/\s+/);
  return (
    <p className="text-base font-light leading-relaxed tracking-tight text-foreground/80 sm:text-lg lg:text-xl">
      {words.map((w, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: Math.min(i * 0.025, 1.4), duration: 0.45 }}
          className="mr-[0.28em] inline-block"
        >
          {w}
        </motion.span>
      ))}
    </p>
  );
};

/* Avatar with a ring that fills while the slide is on screen */
const RailAvatar = ({ t, on, onClick, index, progress }) => (
  <button
    onClick={onClick}
    aria-label={`View testimonial ${index + 1}`}
    aria-current={on}
    className="group relative size-12 shrink-0 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring sm:size-14"
  >
    <svg viewBox="0 0 56 56" className="absolute inset-0 size-full -rotate-90">
      <circle cx="28" cy="28" r="26" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="2" />
      {on && (
        <motion.circle
          key={index}
          cx="28"
          cy="28"
          r="26"
          fill="none"
          stroke="#D72D43"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: progress ? 0 : 1 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
          style={{ filter: "drop-shadow(0 0 4px rgba(215,45,67,0.8))" }}
        />
      )}
    </svg>
    <span
      className={`absolute inset-[5px] overflow-hidden rounded-full transition-all duration-300 ${
        on ? "scale-100" : "scale-95 opacity-50 grayscale group-hover:opacity-90 group-hover:grayscale-0"
      }`}
    >
      <Image
        src={t.user.imageURL}
        alt={t.user.name}
        width={56}
        height={56}
        className="size-full object-cover object-top"
      />
    </span>
  </button>
);

export const AnimatedTestimonials = ({
  testimonials = [],
  isLoading = false,
  autoplay = false,
}) => {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const n = testimonials.length;

  // 3D tilt for the card deck
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [7, -7]), { stiffness: 140, damping: 16 });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-9, 9]), { stiffness: 140, damping: 16 });

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const next = () => setActive((p) => (p + 1) % n);
  const prev = () => setActive((p) => (p - 1 + n) % n);

  const canPlay = autoplay && n > 1 && !reduce;

  useEffect(() => {
    if (!canPlay) return;
    const t = setTimeout(() => setActive((p) => (p + 1) % n), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [canPlay, active, n]);

  useEffect(() => {
    if (n && active >= n) setActive(0);
  }, [active, n]);

  if (isLoading) {
    return (
      <section className="py-12 sm:py-16 md:py-20 lg:py-24">
        <div className="page-container">
          <div className="h-8 w-48 animate-pulse rounded-full bg-foreground/10 sm:h-10 sm:w-64" />
          <div className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
            <div className="aspect-[4/5] animate-pulse rounded-3xl bg-foreground/5 md:aspect-[4/3]" />
            <div className="flex flex-col justify-center">
              <div className="space-y-3">
                <div className="h-5 w-full animate-pulse rounded-full bg-foreground/5" />
                <div className="h-5 w-5/6 animate-pulse rounded-full bg-foreground/5" />
                <div className="h-5 w-4/6 animate-pulse rounded-full bg-foreground/5" />
              </div>
              <div className="mt-8 flex items-center gap-3">
                <div className="size-12 animate-pulse rounded-full bg-foreground/10" />
                <div className="h-4 w-32 animate-pulse rounded-full bg-foreground/10" />
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (!n) return null;

  const t = testimonials[active];

  return (
    <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 lg:py-24">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: "radial-gradient(45% 45% at 25% 60%, hsl(var(--primary) / 0.10), transparent 70%)",
        }}
      />

      <div className="page-container relative">
        <Heading />

        <div className="mt-12 grid grid-cols-1 items-center gap-12 sm:mt-14 md:mt-16 md:grid-cols-[0.9fr_1.1fr] md:gap-14 lg:gap-20">
          {/* deck of photo cards */}
          <div
            className="relative mx-auto w-full max-w-sm md:max-w-none"
            style={{ perspective: 1100 }}
            onMouseMove={onMove}
            onMouseLeave={onLeave}
          >
            {/* orbit decoration */}
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 40, ease: "linear", repeat: reduce ? 0 : Infinity }}
              className="absolute -inset-6 rounded-full border border-dashed border-foreground/[0.08] sm:-inset-10"
            >
              <span className="absolute left-1/2 top-0 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary shadow-glow-sm" />
            </motion.div>

            <motion.div
              style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
              className="relative aspect-[4/5] w-full md:aspect-[5/6]"
            >
              {testimonials.map((item, i) => {
                const order = (i - active + n) % n;
                const visible = order < 3;
                const leaving = n > 3 && order === n - 1;
                return (
                  <motion.div
                    key={item?.user?.imageURL ?? i}
                    animate={{
                      x: leaving ? "-70%" : order * 22,
                      y: leaving ? 0 : order * -18,
                      scale: leaving ? 0.95 : 1 - order * 0.06,
                      rotate: leaving ? -14 : order * 4,
                      opacity: visible ? 1 - order * 0.28 : 0,
                    }}
                    transition={{ type: "spring", stiffness: 160, damping: 22 }}
                    className="absolute inset-0 overflow-hidden rounded-3xl border border-border bg-card shadow-2xl shadow-black/60"
                    style={{ zIndex: n - order, pointerEvents: order === 0 ? "auto" : "none" }}
                  >
                    <Image
                      src={item.user.imageURL}
                      alt={item.user.name}
                      fill
                      draggable={false}
                      sizes="(min-width: 768px) 40vw, 90vw"
                      className="object-cover object-top"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />

                    {order === 0 && (
                      <>
                        {/* light sweep each time a card comes forward */}
                        <motion.span
                          key={`shine-${active}`}
                          initial={{ x: "-120%" }}
                          animate={{ x: "220%" }}
                          transition={{ duration: 1.1, delay: 0.15, ease: "easeInOut" }}
                          className="pointer-events-none absolute inset-y-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/15 to-transparent"
                        />
                        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between rounded-2xl border border-border bg-background/60 px-4 py-3 backdrop-blur-md sm:bottom-5 sm:left-5 sm:right-5">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-foreground sm:text-base">
                              {item.user.name}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{item.user.country}</p>
                          </div>
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary shadow-glow-sm">
                            <IconQuote className="size-4 text-white" />
                          </span>
                        </div>
                      </>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          {/* quote */}
          <div className="relative min-w-0">
            <IconQuote
              className="pointer-events-none absolute -left-2 -top-10 size-28 text-primary/15 sm:-top-14 sm:size-40"
              strokeWidth={1}
            />

            <div className="relative min-h-[11rem]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active}
                  exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
                  transition={{ duration: 0.25 }}
                >
                  <QuoteText text={t.comment} />

                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 }}
                    className="mt-8 flex items-center gap-3"
                  >
                    <span className="h-px w-10 bg-primary" />
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">{t.user.name}</span>
                      {t.user.country ? `, ${t.user.country}` : ""}
                    </p>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* rail */}
            <div className="mt-10 flex items-center justify-between gap-4">
              <div className="flex min-w-0 gap-2.5 overflow-x-auto py-1 [scrollbar-width:none]">
                {testimonials.map((item, i) => (
                  <RailAvatar
                    key={item?.user?.imageURL ?? i}
                    t={item}
                    index={i}
                    on={i === active}
                    progress={canPlay}
                    onClick={() => setActive(i)}
                  />
                ))}
              </div>

              <div className="flex shrink-0 gap-2">
                {[
                  ["Previous testimonial", IconArrowLeft, prev],
                  ["Next testimonial", IconArrowRight, next],
                ].map(([label, Btn, fn]) => (
                  <button
                    key={label}
                    onClick={fn}
                    aria-label={label}
                    className="flex size-10 items-center justify-center rounded-full border border-border bg-foreground/[0.03] text-muted-foreground outline-none transition-all hover:border-primary/50 hover:bg-primary/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Btn className="size-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};