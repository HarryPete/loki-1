"use client";

import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";
import { EASE } from "./Reveal";

/**
 * Number card with an icon, a counting value and an optional progress bar.
 *   <StatCard icon={Globe2} value={40} label="Countries" />
 *   <StatCard value={93} suffix="%" label="Success rate" progress={93} />
 */
export function StatCard({ icon: Icon, value, suffix = "+", label, progress, index = 0, className }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ delay: index * 0.1, duration: 0.6, ease: EASE }}
      className={cn(
        "group relative overflow-hidden rounded-card border border-border bg-foreground/[0.03] p-5 transition-colors hover:border-primary/30 sm:p-6",
        className
      )}
    >
      <motion.span
        initial={{ scaleX: 0 }}
        animate={inView ? { scaleX: 1 } : {}}
        transition={{ delay: 0.3 + index * 0.1, duration: 0.9, ease: "easeOut" }}
        className="absolute inset-x-0 top-0 h-px origin-left bg-gradient-to-r from-primary via-primary/40 to-transparent"
      />
      <span className="pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-primary/0 blur-2xl transition-colors duration-slow group-hover:bg-primary/20" />

      {Icon && (
        <span className="mb-5 flex size-9 items-center justify-center rounded-control border border-border bg-foreground/5 text-primary-soft">
          <Icon className="size-4" />
        </span>
      )}

      <p className="text-stat text-foreground">
        <CountUp value={value} run={inView} />
        <span className="text-primary">{suffix}</span>
      </p>
      <p className="mt-1.5 text-small text-muted-foreground">{label}</p>

      {typeof progress === "number" && (
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-foreground/10">
          <motion.div
            initial={{ width: 0 }}
            animate={inView ? { width: `${progress}%` } : {}}
            transition={{ delay: 0.5, duration: 1.6, ease: EASE }}
            className="h-full rounded-full bg-gradient-accent"
          />
        </div>
      )}
    </motion.div>
  );
}