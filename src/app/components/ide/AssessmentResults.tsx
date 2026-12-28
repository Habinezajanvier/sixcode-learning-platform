import { ClipboardCheck } from "lucide-react";
import { EmptyState } from "@/app/components/ui/empty-state";

export function AssessmentResults({ maxScore }: { maxScore: number }) {
  return (
    <EmptyState
      icon={ClipboardCheck}
      title="No assessment yet"
      description={`Submitting isn't available yet. Once it is, your marks out of ${maxScore} and each test's result appear here, apart from Run's console output.`}
      className="m-4"
    />
  );
}
