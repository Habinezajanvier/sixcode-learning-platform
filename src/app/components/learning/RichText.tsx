import { Fragment } from "react";

/** Renders lesson prose, turning `backtick` spans into inline code. */
export function RichText({ text }: { text: string }) {
  return text.split("`").map((part, index) =>
    index % 2 === 1 ? (
      <code
        key={index}
        className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.875em] text-foreground"
      >
        {part}
      </code>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  );
}
