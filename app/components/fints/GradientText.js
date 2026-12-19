import { cn } from "@/lib/utils";

/** Accent gradient for the highlighted part of a heading. */
export function GradientText({ children, className, as: Tag = "span" }) {
  return <Tag className={cn("text-gradient-accent", className)}>{children}</Tag>;
}