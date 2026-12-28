import { CodeBlock } from "@/app/components/learning/markdown/CodeBlock";
import { Typography } from "@/app/components/ui/typography";

export function ExerciseSamples({ samples }: { samples: IExerciseSample[] }) {
  return (
    <ol className="space-y-5">
      {samples.map((sample, i) => (
        <li key={i} className="space-y-2">
          {samples.length > 1 && (
            <Typography variant="label" as="h4">
              Example {i + 1}
            </Typography>
          )}
          <CodeBlock
            code={sample.input}
            language="input"
            copyLabel={`Copy input ${i + 1}`}
            className="my-0"
          />
          <CodeBlock
            code={sample.output}
            language="output"
            copyLabel={`Copy output ${i + 1}`}
            className="my-0"
          />
          {sample.explanation && (
            <Typography variant="small" className="text-muted-foreground">
              {sample.explanation}
            </Typography>
          )}
        </li>
      ))}
    </ol>
  );
}
