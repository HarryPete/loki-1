"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * FINTS loading state: rotating rings, orbiting signals and a pulsing core.
 *   <WorkspaceLoader />                      page-level loader
 *   <WorkspaceLoader label="Loading batch" /> with a visible caption
 *   <WorkspaceLoader className="min-h-screen" />  full screen
 * Motion is turned off for visitors who prefer reduced motion; the loader then shows as a still image.
 */
export function WorkspaceLoader({ label, className, ...props }) {
  const reduce = useReducedMotion();

  // spread on a motion element to animate it, or get nothing at all when motion is reduced
  const loop = (animate, transition) =>
    reduce ? {} : { animate, transition: { repeat: Infinity, ...transition } };

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex min-h-[60vh] flex-col items-center justify-center gap-6 overflow-hidden", className)}
      {...props}
    >
      <div className="relative flex size-56 items-center justify-center" aria-hidden="true">
        {/* Ambient glow */}
        <motion.div
          className="absolute size-40 rounded-full bg-primary/10 blur-3xl"
          {...loop({ scale: [0.85, 1.15, 0.85], opacity: [0.3, 0.6, 0.3] }, { duration: 2.8, ease: "easeInOut" })}
        />

        {/* Outer rotating ring */}
        <motion.div
          className="absolute size-44 rounded-full border border-border/70 border-t-primary/70"
          {...loop({ rotate: 360 }, { duration: 4, ease: "linear" })}
        />

        {/* Dashed ring */}
        <motion.div
          className="absolute size-36 rounded-full border border-dashed border-primary/30"
          {...loop({ rotate: -360 }, { duration: 8, ease: "linear" })}
        />

        {/* Scanning arc */}
        <motion.div
          className="absolute size-32 rounded-full border-2 border-transparent border-t-primary"
          {...(reduce
            ? {}
            : {
                animate: { rotate: 360, opacity: [0.4, 1, 0.4] },
                transition: {
                  rotate: { duration: 1.8, repeat: Infinity, ease: "linear" },
                  opacity: { duration: 1.2, repeat: Infinity, ease: "easeInOut" },
                },
              })}
        />

        {/* Orbiting signal */}
        <motion.div className="absolute size-40" {...loop({ rotate: 360 }, { duration: 3.5, ease: "linear" })}>
          <span className="absolute left-1/2 top-0 block size-2 -translate-x-1/2 rounded-full bg-primary shadow-[0_0_14px_hsl(var(--primary))]" />
        </motion.div>

        {/* Secondary orbit */}
        <motion.div className="absolute size-28" {...loop({ rotate: -360 }, { duration: 2.5, ease: "linear" })}>
          <span className="absolute bottom-0 left-1/2 block size-1.5 -translate-x-1/2 rounded-full bg-primary/70" />
        </motion.div>

        {/* Core */}
        <motion.div
          className="relative flex size-20 items-center justify-center rounded-full border border-primary/30 bg-background/80 backdrop-blur-xl"
          {...loop(
            {
              boxShadow: [
                "0 0 0 0 hsl(var(--primary) / 0)",
                "0 0 30px 6px hsl(var(--primary) / 0.12)",
                "0 0 0 0 hsl(var(--primary) / 0)",
              ],
            },
            { duration: 2, ease: "easeInOut" }
          )}
        >
          <motion.div
            className="size-3 rounded-full bg-primary"
            {...loop({ scale: [0.8, 1.2, 0.8], opacity: [0.65, 1, 0.65] }, { duration: 1.4, ease: "easeInOut" })}
          />
        </motion.div>

        {/* Peripheral nodes */}
        <motion.span
          className="absolute left-4 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-primary/60"
          {...loop({ opacity: [0.2, 1, 0.2] }, { duration: 1.5 })}
        />
        <motion.span
          className="absolute right-4 top-1/2 size-1.5 -translate-y-1/2 rounded-full bg-primary/60"
          {...loop({ opacity: [1, 0.2, 1] }, { duration: 1.5 })}
        />
        <motion.span
          className="absolute left-1/2 top-4 size-1 -translate-x-1/2 rounded-full bg-primary/50"
          {...loop({ opacity: [0.2, 1, 0.2] }, { duration: 1.8 })}
        />
        <motion.span
          className="absolute bottom-4 left-1/2 size-1 -translate-x-1/2 rounded-full bg-primary/50"
          {...loop({ opacity: [1, 0.2, 1] }, { duration: 1.8 })}
        />
      </div>

      {/* always readable by screen readers; shown on screen only when a label is passed */}
      <p className={label ? "text-small text-muted-foreground" : "sr-only"}>{label ?? "Loading"}</p>
    </div>
  );
}