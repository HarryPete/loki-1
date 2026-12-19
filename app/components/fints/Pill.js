import { cn } from "@/lib/utils";
import { StatusDot } from "./StatusDot";

/** The rounded label with a pulsing dot that sits above headings. */
export function Pill({ children, dot = true, tone = "primary", className, ...props }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full border border-border bg-foreground/5 px-4 py-1.5 text-caption text-muted-foreground backdrop-blur sm:text-small",
        className
      )}
      {...props}
    >
      {dot && <StatusDot pulse tone={tone} />}
      {children}
    </div>
  );
}