import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";

interface Swatch {
  name: string;
  token: string;
  hex?: string;
}

export function ColorSwatches({ colors }: { colors: Swatch[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
      {colors.map((color) => (
        <div key={color.token} className="space-y-2">
          <div
            className={cn("h-20 rounded-xl border border-border", color.token)}
          />
          <div>
            <Typography variant="label" className="block">
              {color.name}
            </Typography>
            <Typography
              variant="mono"
              className="text-xs text-muted-foreground"
            >
              {color.hex ?? color.token}
            </Typography>
          </div>
        </div>
      ))}
    </div>
  );
}
