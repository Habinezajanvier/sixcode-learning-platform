import { useReveal } from "@/app/hooks/reveal.hooks";
import { cn } from "./utils";

interface RevealProps extends React.ComponentProps<"div"> {
  /** Milliseconds to wait once in view, to stagger neighbours. */
  delay?: number;
}

/** Fades its content in, once, as it enters the viewport. */
export function Reveal({
  delay = 0,
  className,
  style,
  ...props
}: Omit<RevealProps, "ref">) {
  const { ref, state } = useReveal<HTMLDivElement>();

  return (
    <div
      ref={ref}
      data-slot="reveal"
      data-state={state}
      className={cn(
        // Focus and print must never land on hidden content.
        "motion-safe:data-[state=hidden]:not-focus-within:not-print:translate-y-4 motion-safe:data-[state=hidden]:not-focus-within:not-print:opacity-0",
        "motion-safe:data-[state=shown]:transition-[opacity,translate] motion-safe:data-[state=shown]:duration-700 motion-safe:data-[state=shown]:ease-out",
        className,
      )}
      style={{ ...style, transitionDelay: delay ? `${delay}ms` : undefined }}
      {...props}
    />
  );
}
