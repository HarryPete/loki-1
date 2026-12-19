"use client";

import { motion } from "framer-motion";
import { CalendarDays, Sparkles } from "lucide-react";
import { Reveal } from "@/app/components/fints/Reveal";
import { Pill } from "@/app/components/fints/Pill";
import { SectionHeading } from "@/app/components/fints/SectionHeading";
import { Button } from "@/app/components/fints/Button";

const batches = [
  {
    title: "CAMS - 161",
    description: "Comprehensive learning program for aspirants preparing for CAMS certification.",
    date: "August 14",
    link: "/courses/cams",
    featured: true,
  },
  {
    title: "CAMS - 0",
    description: "An accelerated course for individuals aiming to quickly prepare for the CAMS certification.",
    date: "Fastrack Batch",
    link: "/courses/cams",
  },
  {
    title: "CGSS - 7",
    description: "Comprehensive learning program for aspirants preparing for CGSS certification.",
    date: "October 6",
    link: "/courses/cgss",
  },
];

const features = [
  "Intensive and fast-paced learning",
  "Expert-curated resources",
  "Focused coverage of critical topics",
];

const trackPointer = (e) => {
  const rect = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
};

const BatchCard = ({ batch, index }) => (
  <motion.article
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ delay: index * 0.12, duration: 0.6, ease: "easeOut" }}
    onMouseMove={trackPointer}
    className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border p-5 transition-colors duration-300 sm:p-6 md:p-7 ${
      batch.featured
        ? "border-primary/40 bg-primary/[0.06] lg:-translate-y-3"
        : "border-border bg-foreground/[0.025] hover:border-foreground/20"
    }`}
  >
    <div
      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      style={{
        background:
          "radial-gradient(320px circle at var(--mx, 50%) var(--my, 50%), hsl(var(--primary) / 0.16), transparent 70%)",
      }}
    />

    {batch.featured && (
      <>
        <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-primary/25 blur-3xl" />
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
      </>
    )}

    <div className="relative mb-8">
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-border bg-foreground/[0.04] px-3 py-1 text-xs text-muted-foreground">
          <CalendarDays size={13} className="text-primary-soft" />
          {batch.date}
        </span>
        {batch.featured && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground shadow-glow-sm">
            <Sparkles size={12} />
            Recommended
          </span>
        )}
      </div>

      <h3 className="mt-6 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
        {batch.title}
      </h3>
      <p className="mt-4 text-sm text-muted-foreground sm:text-base">{batch.description}</p>
    </div>

    <ul className="relative flex-1 space-y-3">
      {features.map((f) => (
        <li key={f} className="flex items-start gap-3 text-sm text-muted-foreground">
          <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/15">
            <svg className="size-3 text-primary-soft" viewBox="0 0 12 12" fill="none">
              <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          {f}
        </li>
      ))}
    </ul>

    <div className="relative mt-8">
      <Button
        href={batch.link}
        variant={batch.featured ? "primary" : "secondary"}
        arrow
        className="w-full justify-center"
      >
        View batch details
      </Button>
    </div>
  </motion.article>
);

const UpcomingBatches = () => (
  <section className="relative overflow-hidden py-12 sm:py-16 md:py-20 lg:py-24">
    <div
      className="pointer-events-none absolute inset-0"
      style={{
        background: "radial-gradient(45% 40% at 20% 0%, hsl(var(--primary) / 0.09), transparent 70%)",
      }}
    />

    <div className="page-container relative">
      <Reveal className="mb-12 sm:mb-14 md:mb-16">
        <SectionHeading
          pill={<Pill>Upcoming batches</Pill>}
          title="Start your next"
          highlight="certification journey."
          description="Structured learning, expert guidance and focused preparation for globally recognised compliance certifications."
        />
      </Reveal>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:items-stretch lg:pt-3">
        {batches.map((batch, index) => (
          <BatchCard key={batch.title} batch={batch} index={index} />
        ))}
      </div>
    </div>
  </section>
);

export default UpcomingBatches;
