"use client";

import Link from "next/link";
import { cva } from "class-variance-authority";
import { ArrowUpRight, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export const buttonStyles = cva(
  "group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control font-semibold transition-all duration-base ease-out-expo active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-primary text-white hover:brightness-90 hover:shadow-glow",
        secondary: "border border-border bg-foreground/5 text-foreground/80 hover:border-primary/40 hover:text-foreground",
        soft: "border border-primary/40 bg-primary/10 text-primary-soft hover:bg-primary/20 hover:text-foreground",
        ghost: "text-muted-foreground hover:bg-foreground/5 hover:text-foreground",
        destructive: "bg-destructive text-white hover:brightness-90",
      },
      size: {
        sm: "h-9 px-4 text-small",
        md: "h-11 px-5 text-small",
        lg: "h-12 px-6 text-small",
        icon: "size-10 p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

/**
 * One button for the whole site. Pass `href` to render a link with the same look.
 *   <Button arrow>Explore learning</Button>
 *   <Button variant="secondary" href="/courses">All courses</Button>
 *   <Button loading>Saving</Button>
 */
export function Button({ href, variant, size, loading = false, disabled, icon: Icon, arrow = false, className, children, ...props }) {
  const classes = cn(buttonStyles({ variant, size }), className);

  const content = (
    <>
      {loading ? <Loader2 className="size-4 animate-spin" /> : Icon ? <Icon className="size-4" /> : null}
      {children}
      {arrow && (
        <ArrowUpRight className="size-4 transition-transform duration-base group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      )}
    </>
  );

  if (href && !disabled) {
    return (
      <Link href={href} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button type={props.type ?? "button"} disabled={disabled || loading} className={classes} {...props}>
      {content}
    </button>
  );
}