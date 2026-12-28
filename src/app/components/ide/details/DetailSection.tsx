import { Typography } from "@/app/components/ui/typography";

interface DetailSectionProps {
  title: string;
  children: React.ReactNode;
}

export function DetailSection({ title, children }: DetailSectionProps) {
  return (
    <section className="space-y-3 border-t pt-6">
      <Typography variant="overline" as="h3" className="font-mono">
        {title}
      </Typography>
      {children}
    </section>
  );
}
