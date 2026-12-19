"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Pill switch with a sliding highlight.
 *   <SegmentedTabs value={tab} onChange={setTab} items={[{ value: "all", label: "All", count: 12 }, …]} />
 *
 * Item props:
 *   value, label — required
 *   icon         — optional Lucide component
 *   count        — optional number or "x/y" string shown as a badge
 *   progress     — optional 0-100 number; shows a mini progress bar below the label
 *
 * Variants:
 *   "pill" (default) — rounded-full container + rounded-full tabs
 *   "card"           — rounded-2xl container + rounded-xl tabs (use when tabs have progress bars)
 */
export function SegmentedTabs({ items, value, onChange, ariaLabel, variant = "pill", className }) {
  const id = useId().replace(/:/g, "");
  const isCard = variant === "card";

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex max-w-full gap-1 overflow-x-auto border border-border bg-foreground/[0.03] p-1 scrollbar-none",
        isCard ? "rounded-2xl" : "rounded-full",
        className
      )}
    >
      {items.map((item) => {
        const on = item.value === value;
        const Icon = item.icon;
        const hasProgress = typeof item.progress === "number";

        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(item.value)}
            className={cn(
              "relative flex shrink-0 flex-col gap-2 outline-none transition-colors duration-base focus-visible:ring-2 focus-visible:ring-ring",
              isCard ? "min-w-fit flex-1 rounded-xl px-5 py-3 text-left md:flex-none" : "rounded-full px-4 py-2",
              on ? "text-foreground" : "text-muted-foreground hover:text-foreground"
            )}
          >
            {on && (
              <motion.span
                layoutId={`seg-${id}`}
                className={cn(
                  "absolute inset-0 bg-primary/[0.12] border border-primary/30",
                  isCard ? "rounded-xl" : "rounded-full bg-primary border-0 shadow-glow-sm"
                )}
                transition={{ type: "spring", stiffness: 380, damping: 30 }}
              />
            )}

            {/* label row */}
            <span className="relative flex items-center gap-2 text-small font-medium">
              {Icon && (
                <Icon
                  size={15}
                  className={on ? "text-primary-soft" : "text-muted-foreground"}
                />
              )}
              <span className={!isCard && on ? "text-primary-foreground" : ""}>{item.label}</span>
              {item.count !== undefined && (
                <span
                  className={cn(
                    "relative rounded-full px-1.5 text-caption",
                    isCard
                      ? on ? "text-primary-soft" : "text-muted-foreground"
                      : on ? "bg-primary-foreground/20 text-primary-foreground" : "bg-foreground/10 text-subtle-foreground"
                  )}
                >
                  {item.count}
                </span>
              )}
            </span>

            {/* progress bar — only in card variant */}
            {isCard && hasProgress && (
              <span className="relative h-1 overflow-hidden rounded-full bg-foreground/10">
                <motion.span
                  initial={false}
                  animate={{ width: `${Math.min(item.progress, 100)}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="block h-full rounded-full bg-gradient-to-r from-primary to-primary-soft"
                />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}