import { cn } from "@/lib/utils";

const glows = {
  "top-right": "bg-glow-top-right",
  center: "bg-glow-center",
};

/**
 * Page section with standard vertical padding, an optional brand glow and the page container.
 *   <Section glow="center">…</Section>
 */
export function Section({ id, glow, container = true, className, children }) {
  return (
    <section id={id} className={cn("relative overflow-hidden py-section", className)}>
      {glow && <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0", glows[glow])} />}
      {container ? <div className="page-container relative">{children}</div> : children}
    </section>
  );
}

/** Brand glow plus faint grid behind a page. `fixed` keeps it in place while scrolling. */
export function PageBackdrop({ fixed = false, className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none inset-x-0 top-0 overflow-hidden",
        fixed ? "fixed inset-0" : "absolute h-[40rem]",
        className
      )}
    >
      <div className="absolute inset-0 bg-glow-top-right" />
      <div className="absolute inset-0 bg-grid opacity-[0.12] mask-fade-radial" />
    </div>
  );
}

/**
 * Standard public page: backdrop, navbar, content and footer.
 *   <PageShell navbar={<Navbar />} footer={<Footer />}>…</PageShell>
 * Pass `container={false}` when the content brings its own width.
 */
export function PageShell({ navbar, footer, container = true, className, children }) {
  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <PageBackdrop />
      {navbar}
      <main className={cn("relative z-10 pb-section pt-nav", container && "page-container", className)}>{children}</main>
      {footer}
    </div>
  );
}