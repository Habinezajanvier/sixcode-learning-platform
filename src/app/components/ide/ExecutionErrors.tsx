import { cn } from "@/app/components/ui/utils";
import type {
  ExecutionError,
  RunStatus,
  SourceLocation,
} from "@/app/lib/execution/types";
import { SourceLink } from "./SourceLink";

const HEADINGS: Partial<Record<RunStatus, string>> = {
  "compile-error": "Your code didn't compile:",
  unavailable: "The runner couldn't start, so your code didn't run:",
};

interface ExecutionErrorsProps {
  status?: RunStatus;
  errors: ExecutionError[];
  openLocation: (location: SourceLocation) => (() => void) | undefined;
}

/** Problems found around the run (compiling, the time limit, the runner itself). */
export function ExecutionErrors({
  status,
  errors,
  openLocation,
}: ExecutionErrorsProps) {
  if (!errors.length) return null;
  const heading = status && HEADINGS[status];

  return (
    <div className="mt-1">
      {heading && (
        <p
          className={cn(
            "font-mono",
            status === "unavailable" ? "text-warning" : "text-destructive",
          )}
        >
          {heading}
        </p>
      )}
      <ul>
        {errors.map((error, index) => {
          const location =
            error.file && error.line
              ? { file: error.file, line: error.line, column: error.column }
              : null;
          const open = location && openLocation(location);
          return (
            <li
              key={index}
              className={cn(
                "font-mono wrap-break-word whitespace-pre-wrap",
                error.kind === "setup" ? "text-warning" : "text-destructive",
              )}
            >
              {location && (
                <>
                  <SourceLink
                    location={location}
                    onOpen={open ?? undefined}
                  />{" "}
                </>
              )}
              {error.message}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
