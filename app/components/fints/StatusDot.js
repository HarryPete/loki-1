import { cn } from "@/lib/utils";

const tones = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  muted: "bg-foreground/25",
};

/** Small status dot. `pulse` adds the expanding ring, `glow` adds the brand glow. */
export function StatusDot({ tone = "primary", pulse = false, glow = false, className }) {
  return (
    <span className={cn("relative flex size-2 shrink-0", className)}>
      {pulse && (
        <span
          className={cn(
            "absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden",
            tones[tone]
          )}
        />
      )}
      <span className={cn("relative inline-flex size-2 rounded-full", tones[tone], glow && "shadow-glow-sm")} />
    </span>
  );
}