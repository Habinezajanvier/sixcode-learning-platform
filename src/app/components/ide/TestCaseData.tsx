import { Typography } from "@/app/components/ui/typography";
import { compareOutputs, type OutputLine } from "@/app/lib/outputDiff";
import type { runOutput } from "@/app/lib/submissionExecution";
import { ComparedText } from "./ComparedText";

const block =
  "max-h-40 overflow-auto rounded-md bg-muted p-2 font-mono text-xs whitespace-pre-wrap wrap-break-word";

interface Row {
  label: string;
  text: string;
  lines?: OutputLine[];
}

interface TestCaseDataProps {
  call: string | null;
  input: string | null | undefined;
  expected: string | null;
  actual: ReturnType<typeof runOutput>;
  /** Mark where the two differ; only for a wrong answer, since the grader may ignore some differences. */
  compare: boolean;
}

/** A visible test's input, with its expected result beside what the code produced. */
export function TestCaseData({
  call,
  input,
  expected,
  actual,
  compare,
}: TestCaseDataProps) {
  const given: Row[] = [];
  if (call) given.push({ label: "Call", text: call });
  if (input) given.push({ label: "Input", text: input });
  const comparison =
    compare && expected !== null && actual
      ? compareOutputs(expected, actual.text)
      : null;
  const outcome: Row[] = [];
  if (expected !== null) {
    outcome.push({
      label: call ? "Expected result" : "Expected output",
      text: expected,
      lines: comparison?.expected,
    });
  }
  if (actual) {
    outcome.push({
      label: actual.kind === "value" ? "Your result" : "Your output",
      text: actual.text,
      lines: comparison?.actual,
    });
  }
  if (given.length === 0 && outcome.length === 0) return null;

  return (
    <div className="@container space-y-2">
      {given.length > 0 && <Rows rows={given} />}
      {outcome.length > 0 && (
        <div
          role="group"
          aria-label={
            outcome.length > 1 ? "Expected and actual" : outcome[0].label
          }
          className="grid gap-2 @md:grid-cols-2"
        >
          {outcome.map((row) => (
            <Rows key={row.label} rows={[row]} />
          ))}
        </div>
      )}
      {comparison?.differs && (
        <Typography variant="caption" as="p">
          Marked lines differ. On them, · is a space, → a tab and ↵ a line
          break.
        </Typography>
      )}
    </div>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <dl className="min-w-0 space-y-2">
      {rows.map(({ label, text, lines }) => (
        <div key={label}>
          <dt>
            <Typography variant="caption">{label}</Typography>
          </dt>
          <dd>
            {lines && lines.length > 0 ? (
              <ComparedText lines={lines} className={block} />
            ) : text ? (
              <pre className={block}>{text}</pre>
            ) : (
              <Typography variant="caption" as="p" className="italic">
                Nothing.
              </Typography>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
