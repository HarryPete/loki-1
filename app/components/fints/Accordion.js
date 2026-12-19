"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * One-open-at-a-time accordion.
 *   <Accordion numbered items={[{ id: "a", title: "Question", subtitle: "3 modules", content: <p>…</p> }]} />
 */
export function Accordion({ items, defaultOpenId = null, numbered = false, className }) {
  const [openId, setOpenId] = useState(defaultOpenId);

  return (
    <div className={cn("space-y-3", className)}>
      {items.map((item, index) => {
        const open = openId === item.id;
        const panelId = `accordion-${item.id}`;

        return (
          <div
            key={item.id}
            className={cn(
              "relative overflow-hidden rounded-card border transition-colors duration-base",
              open ? "border-primary/40 bg-primary/5" : "border-border bg-foreground/[0.03] hover:border-foreground/20"
            )}
          >
            <motion.span
              initial={false}
              animate={{ scaleY: open ? 1 : 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-y-0 left-0 w-0.5 origin-top bg-primary shadow-glow-sm"
            />

            <button
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              onClick={() => setOpenId(open ? null : item.id)}
              className="flex w-full items-center justify-between gap-5 p-5 text-left outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-6"
            >
              <div className="flex min-w-0 items-center gap-4 sm:gap-6">
                {numbered && (
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-full border text-caption font-medium tabular transition-colors duration-base",
                      open
                        ? "border-primary bg-primary text-primary-foreground shadow-glow-sm"
                        : "border-border bg-foreground/5 text-muted-foreground"
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                )}
                <div className="min-w-0">
                  <p className={cn("text-small font-semibold sm:text-body", open ? "text-foreground" : "text-foreground/75")}>
                    {item.title}
                  </p>
                  {item.subtitle && <p className="mt-1 text-caption text-muted-foreground">{item.subtitle}</p>}
                </div>
              </div>

              <motion.span
                animate={{ rotate: open ? 180 : 0 }}
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full border transition-colors",
                  open ? "border-primary/40 bg-primary/15 text-primary-soft" : "border-border text-muted-foreground"
                )}
              >
                <ChevronDown size={15} />
              </motion.span>
            </button>

            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  id={panelId}
                  role="region"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3, ease: "easeOut" }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-border px-5 pb-6 pt-4 text-small text-muted-foreground sm:px-6">
                    {item.content}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}