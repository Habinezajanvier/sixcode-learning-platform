import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";

interface FeatureCardProps {
  icon: LucideIcon;
  title: string;
  description: string;
}

export function FeatureCard({
  icon: Icon,
  title,
  description,
}: FeatureCardProps) {
  return (
    <Card className="py-6 transition-colors hover:border-brand/40">
      <CardContent className="space-y-4">
        <span className="flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
          <Icon className="size-5" />
        </span>
        <Typography variant="h4">{title}</Typography>
        <Typography variant="small" className="text-muted-foreground">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );
}
