"use client";

import { useId } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { StatusDot } from "./StatusDot";
import { cn } from "@/lib/utils";

/** Pill with a status dot, a label and a switch: <ToggleChip label="Access" checked={on} onChange={flip} /> */
export function ToggleChip({ label, checked, onChange, className }) {
  const id = useId();
  return (
    <div className={cn("flex items-center gap-3 rounded-full border border-border bg-foreground/5 py-2 pl-4 pr-2.5", className)}>
      <StatusDot tone={checked ? "primary" : "muted"} glow={!!checked} />
      <Label htmlFor={id} className="text-small text-muted-foreground">
        {label}
      </Label>
      <Switch id={id} checked={!!checked} onCheckedChange={onChange} />
    </div>
  );
}