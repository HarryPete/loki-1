"use client";

import { motion } from "framer-motion";

const blips = [
  { x: "74%", y: "28%", label: "OFAC", hit: true },
  { x: "24%", y: "40%", label: "EU" },
  { x: "58%", y: "76%", label: "UN" },
];

export const SanctionsScene = ({ loop }) => (
  <div className="relative flex h-full items-center justify-center">
    <div className="relative aspect-square h-[92%]">
      {[100, 70, 40].map((s) => (
        <div
          key={s}
          className="absolute rounded-full border border-foreground/[0.08]"
          style={{ inset: `${(100 - s) / 2}%` }}
        />
      ))}
      <div className="absolute inset-x-0 top-1/2 h-px bg-foreground/[0.06]" />
      <div className="absolute inset-y-0 left-1/2 w-px bg-foreground/[0.06]" />

      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 4, ease: "linear", ...loop }}
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, transparent 280deg, rgba(215,45,67,0.45) 360deg)",
        }}
      />

      {blips.map((b, i) => (
        <motion.div
          key={b.label}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5 + i * 0.5, type: "spring" }}
          className="absolute -translate-x-1/2 -translate-y-1/2"
          style={{ left: b.x, top: b.y }}
        >
          {b.hit && (
            <motion.span
              animate={{ scale: [1, 3.2], opacity: [0.7, 0] }}
              transition={{ duration: 1.6, ...loop }}
              className="absolute inset-0 rounded-full bg-primary"
            />
          )}
          <span
            className={`relative block rounded-full ${
              b.hit ? "size-3 bg-primary shadow-glow-sm" : "size-2 bg-foreground/40"
            }`}
          />
          <span
            className={`absolute left-4 top-1/2 -translate-y-1/2 text-[0.7rem] ${
              b.hit ? "font-semibold text-primary-soft" : "text-foreground/35"
            }`}
          >
            {b.hit ? "94%" : b.label}
          </span>
        </motion.div>
      ))}

      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-foreground/15 bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground/80 backdrop-blur">
        V. Petrov
      </div>
    </div>
  </div>
);
