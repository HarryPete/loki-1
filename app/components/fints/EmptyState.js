import { cn } from "@/lib/utils";

/** Icon, title, text and an optional action: <EmptyState icon={Inbox} title="No batches" action={<Button>New</Button>} /> */
export function EmptyState({ icon: Icon, title, description, action, dashed = true, className }) {
  return (
    <div
      className={cn(
        "flex min-h-72 flex-col items-center justify-center rounded-card px-6 py-12 text-center",
        dashed && "border border-dashed border-border",
        className
      )}
    >
      {Icon && (
        <span className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/15 text-primary-soft">
          <Icon className="size-5" />
        </span>
      )}
      <h3 className="text-h4 text-foreground">{title}</h3>
      {description && <p className="mt-2 max-w-sm text-small text-muted-foreground">{description}</p>}
      {action && <div className="mt-6 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}