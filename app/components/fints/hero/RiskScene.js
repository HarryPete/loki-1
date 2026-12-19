"use client";

import { motion } from "framer-motion";
import { CountUp } from "@/app/components/fints/CountUp";

const bars = [
  ["KYC", 70],
  ["Txn", 92],
  ["Sanctions", 45],
];

export const RiskScene = () => (
  <div className="flex h-full flex-col items-center justify-center gap-5">
    <div className="relative w-full max-w-[19rem]">
      <svg viewBox="0 0 300 175" className="w-full">
        <defs>
          <linearGradient id="gauge" x1="0" x2="1">
            <stop offset="0%" stopColor="hsl(var(--warning))" />
            <stop offset="100%" stopColor="hsl(var(--primary))" />
          </linearGradient>
        </defs>
        <path
          d="M 30 160 A 120 120 0 0 1 270 160"
          fill="none"
          stroke="rgba(255,255,255,0.08)"
          strokeWidth="14"
          strokeLinecap="round"
        />
        <motion.path
          d="M 30 160 A 120 120 0 0 1 270 160"
          fill="none"
          stroke="url(#gauge)"
          strokeWidth="14"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 0.87 }}
          transition={{ duration: 1.8, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-1 text-center">
        <p className="text-5xl font-semibold tracking-tight text-foreground">
          <CountUp value={87} duration={1.8} run />
        </p>
      </div>
    </div>

    <div className="grid w-full max-w-[19rem] grid-cols-3 gap-3">
      {bars.map(([label, val], i) => (
        <div key={label}>
          <div className="h-1 overflow-hidden rounded-full bg-foreground/[0.08]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${val}%` }}
              transition={{ delay: 0.6 + i * 0.2, duration: 0.9, ease: "easeOut" }}
              className="h-full rounded-full bg-primary"
            />
          </div>
          <p className="mt-1.5 text-xs text-muted-foreground">{label}</p>
        </div>
      ))}
    </div>
  </div>
);
