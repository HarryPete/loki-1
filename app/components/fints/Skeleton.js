import { cn } from "@/lib/utils";

/** Loading placeholder. Compose it: <Skeleton className="h-4 w-40 rounded-full" /> */
export function Skeleton({ className, ...props }) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-card bg-foreground/5", className)} {...props} />;
}