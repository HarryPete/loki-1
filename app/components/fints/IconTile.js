import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const tile = cva(
  "flex shrink-0 items-center justify-center border transition-all duration-base",
  {
    variants: {
      size: {
        sm: "size-9 rounded-control",
        md: "size-11 rounded-control",
        lg: "size-14 rounded-card",
      },
      active: {
        true: "border-primary bg-primary text-primary-foreground shadow-glow-sm",
        false: "border-border bg-foreground/5 text-primary-soft",
      },
    },
    defaultVariants: { size: "md", active: false },
  }
);

/**
 * Icon in a tile. Inside a SpotlightCard (or any `group`) it fills with the brand color on hover.
 * Pass `active` to force the filled state.
 */
export function IconTile({ icon: Icon, size, active, interactive = true, className }) {
  return (
    <span
      className={cn(
        tile({ size, active: !!active }),
        interactive && !active && "group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground group-hover:shadow-glow-sm",
        className
      )}
    >
      <Icon className={size === "lg" ? "size-6" : size === "sm" ? "size-4" : "size-5"} strokeWidth={1.6} />
    </span>
  );
}