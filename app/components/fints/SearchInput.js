"use client";

import { useEffect, useRef } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Search box with a clear button. Pass `shortcut="/"` to focus it when that key is pressed.
 * `onChange` receives the string, not the event.
 */
export function SearchInput({ value, onChange, placeholder = "Search", shortcut, className, ...props }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!shortcut) return;
    const onKey = (e) => {
      const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName);
      if (e.key === shortcut && !typing) {
        e.preventDefault();
        ref.current?.focus();
      }
      if (e.key === "Escape") ref.current?.blur();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shortcut]);

  return (
    <label className={cn("relative block", className)}>
      <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-subtle-foreground" />
      <input
        ref={ref}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full rounded-control border border-border bg-foreground/[0.03] py-3 pl-11 pr-12 text-small text-foreground outline-none transition focus:border-primary/60 focus:bg-foreground/5 focus:shadow-[0_0_0_4px_hsl(var(--primary)/0.12)]"
        {...props}
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label="Clear search"
          className="absolute right-3 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition hover:bg-foreground/10 hover:text-foreground"
        >
          <X size={14} />
        </button>
      ) : (
        shortcut && (
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md border border-border bg-foreground/5 px-1.5 py-0.5 text-caption text-subtle-foreground">
            {shortcut}
          </kbd>
        )
      )}
    </label>
  );
}