"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

/** Sets --mx and --my on the element so a gradient can follow the cursor. */
export const trackPointer = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

/**
 * Card with a cursor-following glow, a top line that draws in and a lift on hover.
 * Pass `href` for a link card. Children can use group-hover (see IconTile).
 */
export function SpotlightCard({ href, as: Tag = "div", lift = true, className, children, ...props }) {
  const Comp = href ? Link : Tag;

  return (
    <Comp
      {...(href ? { href } : {})}
      onMouseMove={trackPointer}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-card border border-border bg-foreground/[0.03] p-5 outline-none transition-all duration-base focus-visible:ring-2 focus-visible:ring-ring hover:border-primary/40 hover:shadow-glow-lg sm:p-6",
        lift && "hover:-translate-y-1",
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-base group-hover:opacity-100"
        style={{
          background:
            "radial-gradient(260px circle at var(--mx, 50%) var(--my, 50%), hsl(var(--primary) / 0.16), transparent 70%)",
        }}
      />
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 bg-gradient-to-r from-primary to-transparent transition-transform duration-slow group-hover:scale-x-100"
      />
      <div className="relative flex flex-1 flex-col">{children}</div>
    </Comp>
  );
}