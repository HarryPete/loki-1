"use client";

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const sizes = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-3xl",
  xl: "sm:max-w-5xl",
};

/**
 * Themed dialog with a brand accent line:
 *   <DialogShell open={open} onOpenChange={setOpen} title="Edit feedback" description="…" footer={<Button>Save</Button>}>…</DialogShell>
 */
export function DialogShell({ open, onOpenChange, title, description, children, footer, size = "md", className }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-h-[90vh] overflow-y-auto border-border bg-card text-card-foreground", sizes[size], className)}>
        <span className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-primary via-primary-soft to-transparent" />
        {(title || description) && (
          <DialogHeader>
            {title && <DialogTitle className="text-h4">{title}</DialogTitle>}
            {description && <DialogDescription className="text-small text-muted-foreground">{description}</DialogDescription>}
          </DialogHeader>
        )}
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  );
}