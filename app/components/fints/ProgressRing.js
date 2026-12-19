"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { CountUp } from "./CountUp";

const sizes = {
  sm: "size-28",
  md: "size-36 sm:size-40",
  lg: "size-48",
};

/**
 * Circular progress with a counting number in the middle.
 *   <ProgressRing value={72} label="sessions done" />
 * Pass children to replace the centre content.
 */
export function ProgressRing({ value, label, size = "md", children, className }) {
  const id = useId().replace(/:/g, "");
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <div className={cn("relative shrink-0", sizes[size], className)}>
      <svg viewBox="0 0 140 140" className="size-full" aria-hidden="true">
        <defs>
          <linearGradient id={`ring-${id}`} x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="hsl(var(--gradient-from))" />
            <stop offset="100%" stopColor="hsl(var(--gradient-to))" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="70" r="58" fill="none" stroke="hsl(var(--foreground) / 0.08)" strokeWidth="8" />
        <g transform="rotate(-90 70 70)">
          <motion.circle
            cx="70"
            cy="70"
            r="58"
            fill="none"
            stroke={`url(#ring-${id})`}
            strokeWidth="8"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: clamped / 100 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            style={{ filter: "drop-shadow(0 0 6px hsl(var(--primary) / 0.7))" }}
          />
        </g>
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {children ?? (
          <>
            <p className="text-stat text-foreground">
              <CountUp value={clamped} run />
              <span className="text-primary">%</span>
            </p>
            {label && <p className="text-caption text-muted-foreground">{label}</p>}
          </>
        )}
      </div>
    </div>
  );
}