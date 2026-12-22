import type { LucideIcon } from "lucide-react";

interface MetaItemProps {
  icon: LucideIcon;
  children: React.ReactNode;
}

export function MetaItem({ icon: Icon, children }: MetaItemProps) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <Icon className="size-4 shrink-0" aria-hidden />
      {children}
    </span>
  );
}
