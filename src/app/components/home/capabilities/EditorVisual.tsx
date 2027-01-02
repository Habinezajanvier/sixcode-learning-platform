import { CodeLines } from "../preview/CodeLines";

const CODE = `function total(numbers) {
  let sum = 0;
  for (const n of numbers) {
    sum += n;
  }
  return sum;
}`;

export function EditorVisual() {
  return (
    <div className="overflow-hidden rounded-xl border bg-background">
      <p className="border-b px-4 py-2 font-mono text-xs text-muted-foreground">
        total.js
      </p>
      <div className="overflow-hidden py-3">
        <CodeLines code={CODE} focusLine={4} compact />
      </div>
    </div>
  );
}
