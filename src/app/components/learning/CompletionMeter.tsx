import { Progress } from "@/app/components/ui/progress";
import { Typography } from "@/app/components/ui/typography";
import { completionPercent } from "@/app/lib/learning";

interface CompletionMeterProps {
  completed: number;
  total: number;
  className?: string;
}

export function CompletionMeter({
  completed,
  total,
  className,
}: CompletionMeterProps) {
  const percent = completionPercent(completed, total);

  return (
    <div className={className}>
      <div className="mb-2 flex items-baseline justify-between gap-2">
        <Typography variant="caption">
          {completed} of {total} lessons
        </Typography>
        <Typography variant="mono" className="text-xs">
          {percent}%
        </Typography>
      </div>
      <Progress value={percent} label={`${percent}% of lessons complete`} />
    </div>
  );
}
