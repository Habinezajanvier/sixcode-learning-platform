import { useId } from "react";
import { Separator } from "@/app/components/ui/separator";

interface SectionProps {
  title: string;
  description?: string;
  /** Trailing header slot, such as a "View all" link or a status badge. */
  action?: React.ReactNode;
  children: React.ReactNode;
}

export function Section({
  title,
  description,
  action,
  children,
}: SectionProps) {
  const headingId = useId();
  return (
    <section aria-labelledby={headingId} className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h2
            id={headingId}
            className="font-sans text-2xl font-semibold tracking-tight text-foreground"
          >
            {title}
          </h2>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <Separator />
      {children}
    </section>
  );
}
