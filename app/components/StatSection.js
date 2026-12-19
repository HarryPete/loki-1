"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Globe2, Layers, Trophy, Target } from "lucide-react";
import { CountUp } from "@/app/components/fints/CountUp";
import { EASE } from "@/app/components/fints/Reveal";

const stats = [
  { value: 40,   suffix: "+", label: "Countries reached",  icon: Globe2,  desc: "Global learner network" },
  { value: 160,  suffix: "+", label: "Batches completed",  icon: Layers,  desc: "Structured learning cohorts" },
  { value: 2000, suffix: "+", label: "Certified achievers", icon: Trophy, desc: "CAMS & CGSS certified" },
  { value: 93,   suffix: "%", label: "Success rate",       icon: Target,  desc: "First-attempt pass rate" },
];

const StatItem = ({ value, suffix, label, icon: Icon, desc, index }) => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.6, ease: EASE }}
      className="group flex flex-col gap-3 px-6 py-6 sm:px-8 sm:py-8"
    >
      {/* icon + label row */}
      <div className="flex items-center gap-2.5">
        <span className="flex size-7 items-center justify-center rounded-lg border border-primary/20 bg-primary/10">
          <Icon className="size-3.5 text-primary-soft" strokeWidth={1.8} />
        </span>
        <span className="text-small text-muted-foreground">{label}</span>
      </div>

      {/* big number */}
      <p className="text-stat text-foreground">
        <CountUp value={value} run={inView} />
        <span className="ml-0.5 text-primary">{suffix}</span>
      </p>

      {/* sub-description */}
      <p className="text-caption text-muted-foreground/70">{desc}</p>
    </motion.div>
  );
};

const StatSection = () => (
  <section className="relative py-6 sm:py-8">
    <div className="page-container">
      <div className="overflow-hidden rounded-2xl border border-border bg-foreground/[0.02]">
        {/* top shimmer line */}
        <span className="block h-px w-full bg-gradient-to-r from-transparent via-primary/40 to-transparent" />

        <div className="grid grid-cols-2 divide-x divide-y divide-border lg:grid-cols-4 lg:divide-y-0">
          {stats.map((s, i) => (
            <StatItem key={s.label} index={i} {...s} />
          ))}
        </div>

        {/* bottom shimmer line */}
        <span className="block h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>
    </div>
  </section>
);

export default StatSection;
