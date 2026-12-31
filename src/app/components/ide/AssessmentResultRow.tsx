import { Badge } from "@/app/components/ui/badge";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { Typography } from "@/app/components/ui/typography";
import { assessmentStatus } from "@/app/lib/assessment";
import { timeAgo } from "@/app/lib/format";

interface AssessmentResultRowProps {
  result: IAssessmentResultSummary;
  number: number;
}

export function AssessmentResultRow({
  result,
  number,
}: AssessmentResultRowProps) {
  const status = assessmentStatus(result);
  const at = result.evaluatedAt ?? result.createdAt;
  const name = `Assessment ${number}${result.current ? " (current)" : ""}`;

  return (
    <li aria-label={name} className="space-y-1 px-3 py-2">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <Typography
          variant="small"
          as="span"
          className="min-w-0 flex-1 font-medium"
        >
          Assessment {number}
          {result.current && (
            <Badge variant="outline" className="ml-2">
              Current
            </Badge>
          )}
        </Typography>
        <Typography
          variant="small"
          as="span"
          className="font-mono tabular-nums"
        >
          {result.score === null ? (
            <span className="font-sans text-muted-foreground">No marks</span>
          ) : (
            `${result.score}/${result.maxScore}${result.percentage === null ? "" : ` (${result.percentage}%)`}`
          )}
        </Typography>
        <StatusBadge tone={status.tone} label={status.label} />
      </div>
      <Typography variant="caption" as="p">
        <time dateTime={at} title={new Date(at).toLocaleString()}>
          {timeAgo(at)}
        </time>
        {result.message && ` · ${result.message}`}
      </Typography>
      {result.feedback && (
        <Typography variant="small" as="p" className="whitespace-pre-wrap">
          {result.feedback}
        </Typography>
      )}
    </li>
  );
}
