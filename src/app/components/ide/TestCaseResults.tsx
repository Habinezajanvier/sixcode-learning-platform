import { Typography } from "@/app/components/ui/typography";
import { TestCaseResult } from "./TestCaseResult";

interface TestCaseResultsProps {
  assessment: IAssessmentFeedback | null;
}

/**
 * Each test's verdict, as far as the exercise's feedback visibility allows. Run
 * measurements and error output live under Run results; this is the assessment's side.
 */
export function TestCaseResults({ assessment }: TestCaseResultsProps) {
  if (!assessment) return null;
  const tests = assessment.testCases;

  return (
    <section aria-labelledby="test-results-heading" className="space-y-2">
      <Typography variant="label" as="h3" id="test-results-heading">
        Test results
      </Typography>
      {tests === undefined ? (
        <Typography variant="caption" as="p">
          {assessment.visibility === "score_only"
            ? "This exercise shows only your marks, not each test's result."
            : "Test results appear once your submission has been assessed."}
        </Typography>
      ) : tests.length === 0 ? (
        <Typography variant="caption" as="p">
          This exercise has no automated tests.
        </Typography>
      ) : (
        <ol className="space-y-2">
          {tests.map((test, index) => (
            <TestCaseResult key={index} test={test} number={index + 1} />
          ))}
        </ol>
      )}
    </section>
  );
}
