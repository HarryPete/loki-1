"use client";

import { motion, useReducedMotion } from "framer-motion";

export const EASE = [0.22, 1, 0.36, 1]; // same curve as ease-out-expo

/** Fades and slides content in once when it scrolls into view. `index` staggers siblings. */
export function Reveal({ children, as = "div", delay = 0, index = 0, y = 20, once = true, className, ...props }) {
  const reduce = useReducedMotion();
  const Comp = motion[as] ?? motion.div;

  return (
    <Comp
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-60px" }}
      transition={{ duration: 0.6, delay: delay + Math.min(index * 0.06, 0.4), ease: EASE }}
      className={className}
      {...props}
    >
      {children}
    </Comp>
  );
}