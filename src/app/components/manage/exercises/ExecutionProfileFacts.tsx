import { languageLabel } from "@/app/lib/learning";

interface ExecutionProfileFactsProps {
  /** The full option, once the profiles have loaded. */
  profile?: IExecutionProfileOption;
  summary: IExecutionProfileSummary;
}

/** Where a language runs and its default limits; commands and environment are never shown. */
export function ExecutionProfileFacts({
  profile,
  summary,
}: ExecutionProfileFactsProps) {
  const facts = [
    languageLabel(summary.language, summary.languageVersion),
    summary.runtimeType === "browser"
      ? "Runs in the browser, checked with Run"
      : "Runs on the server, can be submitted",
    profile && `${profile.timeLimit} ms`,
    profile && `${profile.memoryLimit} MB`,
  ].filter(Boolean);
  return <p className="text-xs text-muted-foreground">{facts.join(" · ")}</p>;
}
