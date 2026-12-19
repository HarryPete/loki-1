import { cn } from "@/lib/utils";

/** Keyword or filter chip. Pass `active` for the selected state; pass onClick to make it a button. */
export function Chip({ active = false, onClick, className, children, ...props }) {
  const classes = cn(
    "rounded-full border px-3.5 py-1 text-small transition-colors duration-base",
    active
      ? "border-primary/40 bg-primary/15 text-primary-soft"
      : "border-border bg-foreground/[0.03] text-muted-foreground",
    onClick && "outline-none hover:border-foreground/25 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
    className
  );

  return onClick ? (
    <button type="button" onClick={onClick} aria-pressed={active} className={classes} {...props}>
      {children}
    </button>
  ) : (
    <span className={classes} {...props}>
      {children}
    </span>
  );
}