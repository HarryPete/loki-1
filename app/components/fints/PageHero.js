"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Pill } from "./Pill";

/**
 * Full-width hero card used at the top of every admin page.
 *
 * <PageHero
 *   pill="Assessment center"
 *   title="Mock"
 *   highlight="tests."
 *   description="Create and manage assessment sets."
 *   stat={{ label: "sets", value: 12 }}
 *   action={<Button>Create</Button>}
 * />
 */
export function PageHero({ pill, title, highlight, description, stat, action, titleSize = "text-h2", descriptionSize = "text-base", className }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className={cn(
        "relative overflow-hidden rounded-3xl border border-border bg-card",
        className
      )}
    >
      {/* top shimmer */}
      <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />

      {/* radial glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(55% 90% at 90% 0%, hsl(var(--primary) / 0.15), transparent 70%)" }}
      />

      <div className="relative flex flex-col justify-between gap-6 px-6 py-7 sm:px-8 lg:flex-row lg:items-end lg:px-10">
        <div>
          {/* pill */}
          {pill && (
            <Pill dot={false} className="mb-5">{pill}</Pill>
          )}

          {/* heading */}
          <h1 className={cn(titleSize, "text-foreground")}>
            {title}{" "}
            {highlight && (
              <span className="bg-gradient-to-r from-primary to-primary-soft bg-clip-text text-transparent">
                {highlight}
              </span>
            )}
          </h1>

          {/* sub heading */}
          {description && (
            typeof description === 'string'
              ? <p className={cn("mt-4 max-w-xl text-muted-foreground", descriptionSize)}>{description}</p>
              : <div className="mt-4">{description}</div>
          )}

          {/* stat */}
          {stat && (
            <p className="mt-3 text-sm font-medium text-primary-soft">
              <span className="text-foreground">{stat.value}</span>
              {" "}{stat.label}
            </p>
          )}
        </div>

        {/* optional action button */}
        {action && (
          <div className="shrink-0">{action}</div>
        )}
      </div>
    </motion.section>
  );
}
