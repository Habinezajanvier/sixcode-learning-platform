import { useId } from "react";
import { cn } from "./utils";

interface CheckboxProps extends Omit<React.ComponentProps<"input">, "type"> {
  /** Clickable text beside the box; omit and pass `aria-label` for a bare box. */
  label?: React.ReactNode;
  /** Secondary line under the label. */
  description?: React.ReactNode;
}

/** A native checkbox, so forms, `register` and indeterminate state work as the browser does. */
export function Checkbox({
  label,
  description,
  className,
  id,
  ...props
}: CheckboxProps) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  const descriptionId = description ? `${inputId}-description` : undefined;

  const box = (
    <input
      type="checkbox"
      id={inputId}
      aria-describedby={descriptionId}
      data-slot="checkbox"
      className={cn(
        "mt-0.5 size-4 shrink-0 cursor-pointer rounded accent-primary outline-none",
        "focus-visible:ring-[3px] focus-visible:ring-ring/50",
        "disabled:cursor-not-allowed disabled:opacity-50",
        !label && className,
      )}
      {...props}
    />
  );

  if (!label) return box;

  return (
    <div className={cn("flex items-start gap-2.5", className)}>
      {box}
      <div className="grid gap-0.5">
        <label
          htmlFor={inputId}
          className="cursor-pointer text-sm leading-5 font-medium peer-disabled:cursor-not-allowed"
        >
          {label}
        </label>
        {description && (
          <p id={descriptionId} className="text-xs text-muted-foreground">
            {description}
          </p>
        )}
      </div>
    </div>
  );
}
