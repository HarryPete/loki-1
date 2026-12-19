"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Pill } from "./Pill";

export function WorkspaceLoader({ className }) {
  return (
    <div
      className={cn(
        "relative flex min-h-[60vh] w-full items-center justify-center overflow-hidden",
        className
      )}
    >
      <motion.div
        className="absolute size-72 rounded-full bg-primary/10 blur-3xl"
        animate={{
          scale: [0.8, 1.15, 0.8],
          opacity: [0.2, 0.45, 0.2],
        }}
        transition={{
          duration: 3.5,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      <div className="relative flex size-44 items-center justify-center">
        <motion.div
          className="absolute inset-0 rounded-full border border-border"
          animate={{ rotate: 360 }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <motion.div
          className="absolute inset-5 rounded-full border border-dashed border-primary/30"
          animate={{ rotate: -360 }}
          transition={{
            duration: 7,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <motion.div
          className="absolute inset-2 rounded-full border-2 border-transparent border-t-primary border-r-primary/20"
          animate={{ rotate: 360 }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "linear",
          }}
        />

        <motion.div
          className="absolute inset-0"
          animate={{ rotate: 360 }}
          transition={{
            duration: 3.2,
            repeat: Infinity,
            ease: "linear",
          }}
        >
          <span className="absolute left-1/2 top-0 size-2 -translate-x-1/2 rounded-full bg-primary shadow-glow" />
        </motion.div>

        <motion.div
          className="relative flex size-20 items-center justify-center rounded-full border border-primary/30 bg-card shadow-glow"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{
            duration: 1.8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <motion.div
            className="absolute size-12 rounded-full bg-primary/10"
            animate={{
              scale: [0.7, 1.15, 0.7],
              opacity: [0.25, 0.6, 0.25],
            }}
            transition={{
              duration: 1.8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          <motion.div
            className="relative size-3 rounded-full bg-primary shadow-glow"
            animate={{
              scale: [0.8, 1.2, 0.8],
              opacity: [0.6, 1, 0.6],
            }}
            transition={{
              duration: 1.2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </motion.div>
      </div>

      <div className="absolute bottom-12 flex flex-col items-center gap-3">
        <Pill>Initializing workspace</Pill>

        <div className="flex items-center gap-1.5 text-caption text-subtle-foreground">
          <span>Connecting</span>

          <span className="flex gap-1">
            {[0, 1, 2].map((index) => (
              <motion.span
                key={index}
                className="size-1 rounded-full bg-primary"
                animate={{
                  opacity: [0.2, 1, 0.2],
                  y: [0, -2, 0],
                }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  delay: index * 0.15,
                }}
              />
            ))}
          </span>
        </div>
      </div>
    </div>
  );
}