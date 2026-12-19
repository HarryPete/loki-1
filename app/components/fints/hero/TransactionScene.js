"use client";

import { motion } from "framer-motion";

const NEUTRAL = "rgba(255,255,255,0.07)";
const OK = "rgba(52,211,153,0.22)";
const WARN = "rgba(251,191,36,0.25)";
const FLAG = "rgba(215,45,67,0.55)";

const chips = [
  { lane: 0, amt: "$1,200", d: 6, delay: 0, to: OK },
  { lane: 0, amt: "$75", d: 5, delay: 3.2, to: OK },
  { lane: 1, amt: "$9,400", d: 6.5, delay: 1.2, to: FLAG, flag: true },
  { lane: 2, amt: "$310", d: 5.5, delay: 2.4, to: OK },
  { lane: 3, amt: "$48,200", d: 7, delay: 0.6, to: WARN },
  { lane: 3, amt: "$640", d: 5, delay: 4, to: OK },
];

export const TransactionScene = ({ loop }) => (
  <div className="relative h-full overflow-hidden">
    {[0, 1, 2, 3].map((l) => (
      <div
        key={l}
        className="absolute inset-x-0 h-px bg-white/[0.06]"
        style={{ top: `${14 + l * 24}%` }}
      />
    ))}

    <div className="absolute inset-y-0 left-[55%] w-px bg-gradient-to-b from-transparent via-primary to-transparent" />
    <motion.div
      animate={{ opacity: [0.25, 0.6, 0.25] }}
      transition={{ duration: 2.4, ...loop }}
      className="absolute inset-y-0 left-[55%] w-24 -translate-x-1/2 bg-gradient-to-r from-transparent via-primary/20 to-transparent"
    />

    {chips.map((c, i) => (
      <motion.div
        key={i}
        initial={{ left: "-14%" }}
        animate={{
          left: ["-14%", "108%"],
          backgroundColor: [NEUTRAL, NEUTRAL, c.to, c.to],
          scale: c.flag ? [1, 1, 1.15, 1] : 1,
        }}
        transition={{
          left: { duration: c.d, delay: c.delay, ease: "linear", ...loop },
          backgroundColor: {
            duration: c.d,
            delay: c.delay,
            times: [0, 0.57, 0.58, 1],
            ease: "linear",
            ...loop,
          },
          scale: { duration: c.d, delay: c.delay, times: [0, 0.57, 0.62, 1], ...loop },
        }}
        className="absolute -translate-y-1/2 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium text-foreground/85 ring-1 ring-foreground/10"
        style={{ top: `${14 + c.lane * 24}%` }}
      >
        {c.amt}
      </motion.div>
    ))}
  </div>
);
