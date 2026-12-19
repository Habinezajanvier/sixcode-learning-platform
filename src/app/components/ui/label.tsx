import * as LabelPrimitive from "@radix-ui/react-label";
import { cn } from "./utils";

interface LabelProps extends React.ComponentProps<typeof LabelPrimitive.Root> {
  optional?: boolean;
  required?: boolean;
}

function Label({
  className,
  optional,
  required,
  children,
  ...props
}: LabelProps) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      className={cn(
        "flex items-center gap-1.5 text-sm leading-none font-medium select-none",
        "group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50",
        "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
      {required && (
        <span aria-hidden className="text-destructive">
          *
        </span>
      )}
      {optional && (
        <span className="font-normal text-muted-foreground">(Optional)</span>
      )}
    </LabelPrimitive.Root>
  );
}

interface FieldHintProps extends React.ComponentProps<"p"> {
  variant?: "info" | "error";
}

function FieldHint({
  className,
  variant = "info",
  children,
  ...props
}: FieldHintProps) {
  return (
    <p
      data-slot="field-hint"
      className={cn(
        "flex items-start gap-1.5 text-xs leading-snug",
        variant === "error" ? "text-destructive" : "text-muted-foreground",
        className,
      )}
      {...props}
    >
      <span className="mt-px shrink-0 text-[13px]">
        {variant === "error" ? "⚠" : "ⓘ"}
      </span>
      <span>{children}</span>
    </p>
  );
}

interface FormFieldProps {
  /** Ties the label to the control — pass the same id to the input. */
  id: string;
  label: string;
  optional?: boolean;
  required?: boolean;
  /** Guidance shown below the control until validation has something to say instead. */
  hint?: React.ReactNode;
  /** Validation message from react-hook-form; the hint is hidden when present. */
  error?: string;
  children: React.ReactNode;
}

function FormField({
  id,
  label,
  optional,
  required,
  hint,
  error,
  children,
}: FormFieldProps) {
  return (
    <div data-slot="form-field" className="flex flex-col gap-2">
      <Label htmlFor={id} optional={optional} required={required}>
        {label}
      </Label>
      {children}
      {error ? (
        <FieldHint variant="error">{error}</FieldHint>
      ) : (
        hint && <FieldHint>{hint}</FieldHint>
      )}
    </div>
  );
}

export { Label, FieldHint, FormField };
