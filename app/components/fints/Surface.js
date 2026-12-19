import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const surfaceStyles = cva("border", {
  variants: {
    variant: {
      glass: "border-border bg-foreground/[0.03]",
      solid: "border-border bg-card text-card-foreground",
      featured: "border-primary/40 bg-primary/5",
      dashed: "border-dashed border-border bg-transparent",
    },
    radius: { card: "rounded-card", panel: "rounded-panel" },
    padded: { none: "", sm: "p-4", md: "p-5 sm:p-6", lg: "p-6 sm:p-8 lg:p-10" },
  },
  defaultVariants: { variant: "glass", radius: "card", padded: "md" },
});

/** Base container: <Surface variant="solid" padded="lg">…</Surface> */
export function Surface({ as: Tag = "div", variant, radius, padded, className, children, ...props }) {
  return (
    <Tag className={cn(surfaceStyles({ variant, radius, padded }), className)} {...props}>
      {children}
    </Tag>
  );
}