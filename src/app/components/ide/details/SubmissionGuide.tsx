import { pluralize } from "@/app/lib/learning";

interface SubmissionGuideProps {
  exercise: IExerciseDetail;
  files: IExerciseFile[];
  entryPath?: string;
  canRun: boolean;
}

const code = (path: string) => (
  <code key={path} className="font-mono text-xs">
    {path}
  </code>
);

const list = (paths: string[]) =>
  paths.flatMap((path, i) => [i > 0 ? ", " : "", code(path)]);

// Every point comes from the exercise's own fields; grading rules stay on the server.
export function SubmissionGuide({
  exercise,
  files,
  entryPath,
  canRun,
}: SubmissionGuideProps) {
  const required = files.filter((f) => f.isRequired).map((f) => f.filePath);
  const readOnly = files.filter((f) => f.isReadOnly).map((f) => f.filePath);
  const usesStdio = exercise.inputDescription || exercise.outputDescription;

  return (
    <ul className="list-disc space-y-2 pl-5 text-sm leading-6">
      {entryPath && <li>Your program starts from {code(entryPath)}.</li>}
      {required.length > 0 && (
        <li>Keep {list(required)}: every submission must include them.</li>
      )}
      {readOnly.length > 0 && (
        <li>{list(readOnly)} can be read but not changed.</li>
      )}
      {usesStdio && (
        <li>
          Read the input and print the output exactly as described above; the
          examples show the expected format.
        </li>
      )}
      <li>
        Scored out of {pluralize(exercise.maxScore, "mark")}; your best score is
        the one kept.
      </li>
      <li>
        {canRun
          ? "Use Run to try your code in the browser first."
          : "This language runs on our servers, so your code is checked when you submit."}
      </li>
    </ul>
  );
}
