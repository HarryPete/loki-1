"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Number that counts up when it scrolls into view and re-counts when `value` changes.
 * Pass `run` to control the start yourself (for example when a parent is already in view).
 */
export function CountUp({
  value,
  duration = 1.6,
  prefix = "",
  suffix = "",
  format = (n) => n.toLocaleString("en-US"),
  run,
  className,
}) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  const go = run ?? inView;
  const from = useRef(0);
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!go) return;
    if (reduce) {
      setN(value);
      return;
    }
    const controls = animate(from.current, value, {
      duration,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        from.current = v;
        setN(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [go, value, duration, reduce]);

  return (
    <span ref={ref} className={cn("tabular", className)}>
      {prefix}
      {format(n)}
      {suffix}
    </span>
  );
}