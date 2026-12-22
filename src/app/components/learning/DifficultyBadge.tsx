import { Badge } from "@/app/components/ui/badge";

const VARIANT = {
  beginner: "secondary",
  intermediate: "outline",
  advanced: "ink",
} as const;

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return (
    <Badge variant={VARIANT[difficulty]} className="capitalize">
      {difficulty}
    </Badge>
  );
}
