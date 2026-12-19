import { cn } from "@/lib/utils";
import { Pill } from "./Pill";
import { GradientText } from "./GradientText";

const titleSizes = {
  section: "text-h2",
  page: "text-h1",
  hero: "text-display",
};

/**
 * Pill + two-line heading + description + optional actions. Used for every section and page header.
 *   <SectionHeading pill="FAQ" title="Questions," highlight="answered." description="…" />
 *   <SectionHeading size="page" pill="Administration" title="Training" highlight="batches." actions={<Button>New batch</Button>} />
 */
export function SectionHeading({
  pill,
  title,
  highlight,
  description,
  size = "section",
  align = "left",
  actions,
  className,
  children,
}) {
  const center = align === "center";

  return (
    <div
      className={cn(
        "flex flex-col gap-6",
        actions && !center && "lg:flex-row lg:items-end lg:justify-between",
        center && "items-center text-center",
        className
      )}
    >
      <div className={cn(center && "flex flex-col items-center")}>
        {pill && <div className="mb-5">{pill}</div>}

        <h2 className={cn(titleSizes[size], "text-foreground", size === "section" ? "max-w-3xl" : "max-w-4xl")}>
          {title}
          {highlight && (
            <>
              <br />
              <GradientText>{highlight}</GradientText>
            </>
          )}
        </h2>

        {description && (
          <p className={cn("mt-5 text-lead text-muted-foreground", center ? "max-w-xl" : "max-w-xl")}>{description}</p>
        )}
        {children}
      </div>

      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}