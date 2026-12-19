import Link from "next/link";
import { cn } from "@/lib/utils";

const edges = {
  none: "bg-transparent",
  muted: "bg-foreground/10",
  primary: "bg-primary/60",
  strong: "bg-primary",
};

/**
 * Row with an accent edge, for lists of people, sessions, mocks and so on.
 *   <ListRow leading={<Avatar/>} title="Name" subtitle="email" trailing={<Button size="icon" …/>} />
 * `tone="danger"` highlights the row (duplicates, warnings).
 */
export function ListRow({ leading, title, subtitle, meta, trailing, edge = "muted", tone, href, className, children }) {
  const classes = cn(
    "group relative flex items-center gap-4 overflow-hidden rounded-card border p-4 transition-colors duration-base",
    tone === "danger"
      ? "border-primary/50 bg-primary/10"
      : "border-border bg-foreground/[0.03] hover:border-primary/30 hover:bg-foreground/[0.05]",
    className
  );

  const body = (
    <>
      <span className={cn("absolute inset-y-0 left-0 w-0.5", edges[edge])} />
      {leading}
      <div className="min-w-0 flex-1">
        {title && <p className="truncate text-small font-medium text-foreground">{title}</p>}
        {subtitle && <p className="mt-0.5 truncate text-caption text-muted-foreground">{subtitle}</p>}
        {children}
      </div>
      {meta && <div className="hidden items-center gap-2 sm:flex">{meta}</div>}
      {trailing}
    </>
  );

  return href ? (
    <Link href={href} className={classes}>
      {body}
    </Link>
  ) : (
    <div className={classes}>{body}</div>
  );
}