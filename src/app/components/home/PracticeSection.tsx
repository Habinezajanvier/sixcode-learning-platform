import { ArrowDown, BookOpen, ListChecks } from "lucide-react";
import { StatusBadge } from "@/app/components/ui/status-badge";
import { CodeLines } from "./preview/CodeLines";
import { PracticeStep } from "./PracticeStep";
import { SectionHeading } from "./SectionHeading";

const LESSON_CODE = `for (const n of numbers) {
  // one number at a time
}`;

const SOLUTION = `function total(numbers) {
  let sum = 0;
  for (const n of numbers) {
    sum += n;
  }
  return sum;
}`;

const STEPS = [
  {
    title: "Learn a concept",
    description: "A short lesson explains one idea, with examples to read.",
    screen: (
      <div className="py-4">
        <p className="flex items-center gap-2 px-4 font-medium">
          <BookOpen className="size-4 text-brand" />
          Loops
        </p>
        <p className="mt-2 mb-3 px-4 text-muted-foreground">
          A for…of loop visits every item in a list, in order.
        </p>
        <CodeLines code={LESSON_CODE} compact />
      </div>
    ),
  },
  {
    title: "Take on an exercise",
    description: "Put the idea to work on a problem with clear requirements.",
    screen: (
      <div className="p-4">
        <p className="flex items-center gap-2 font-medium">
          <ListChecks className="size-4 text-brand" />
          Add up a list
        </p>
        <p className="mt-2 text-muted-foreground">
          Return the sum of every number in the list. An empty list adds up to
          0.
        </p>
        <p className="mt-3 rounded-md bg-muted px-2.5 py-1.5 font-mono text-xs leading-5">
          total([1, 2, 3]) → 6
        </p>
      </div>
    ),
  },
  {
    title: "Write your solution",
    description: "Code it yourself in the workspace, then submit it.",
    screen: (
      <div className="py-4">
        <CodeLines code={SOLUTION} focusLine={4} compact />
      </div>
    ),
  },
  {
    title: "Review and improve",
    description: "See which tests passed, fix what didn't, and try again.",
    screen: (
      <div className="space-y-3 p-4">
        <div className="space-y-2 rounded-lg border p-3">
          <p className="text-muted-foreground">Attempt 1 · 2 of 3 tests</p>
          <StatusBadge tone="error" label="Not passed" />
        </div>
        <ArrowDown className="mx-auto size-4 text-muted-foreground" />
        <div className="space-y-2 rounded-lg border border-brand/40 p-3">
          <p>Attempt 2 · 3 of 3 tests</p>
          <StatusBadge tone="success" label="Passed" />
        </div>
      </div>
    ),
  },
];

export function PracticeSection() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="practice"
      className="scroll-mt-16 border-t bg-muted/30 sm:scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28 lg:px-10">
        <SectionHeading
          id="practice"
          title="Don't just learn the concepts. Put them into practice."
        >
          Understanding a concept is only the beginning. Real progress comes
          from applying it, solving problems, and improving.
        </SectionHeading>
        <ol className="mt-14 grid xl:grid-cols-4 xl:gap-x-6">
          {STEPS.map((step, index) => (
            <PracticeStep key={step.title} number={index + 1} {...step} />
          ))}
        </ol>
      </div>
    </section>
  );
}
