import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const badgeStyles = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-caption font-medium",
  {
    variants: {
      variant: {
        primary: "border-primary/30 bg-primary/10 text-primary-soft",
        neutral: "border-border bg-foreground/5 text-muted-foreground",
        success: "border-success/30 bg-success/10 text-success",
        warning: "border-warning/30 bg-warning/10 text-warning",
        destructive: "border-destructive/30 bg-destructive/10 text-destructive",
        solid: "border-transparent bg-primary text-primary-foreground shadow-glow-sm",
      },
    },
    defaultVariants: { variant: "neutral" },
  }
);

/** Status or count label: <Badge variant="success">Completed</Badge> */
export function Badge({ variant, className, children, ...props }) {
  return (
    <span className={cn(badgeStyles({ variant }), className)} {...props}>
      {children}
    </span>
  );
}