import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Checkbox } from "@/app/components/ui/checkbox";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import { COMPARISON_OPTIONS } from "@/app/lib/assessmentProfile";

interface Comparing {
  comparison: {
    mode: string;
    caseSensitive: boolean;
    numericTolerance: string;
  };
}

interface ComparisonFieldsProps<T extends Comparing> {
  idPrefix: string;
  register: UseFormRegister<T>;
  errors: FieldErrors<T>;
  assessmentType: AssessmentType;
}

/** How output is compared with the expected result; tests may set their own. */
export function ComparisonFields<T extends Comparing>({
  idPrefix,
  register,
  errors,
  assessmentType,
}: ComparisonFieldsProps<T>) {
  // Both forms using this hold `comparison`; the generic can't prove it.
  const reg = register as unknown as UseFormRegister<Comparing>;
  const errs = (errors as FieldErrors<Comparing>).comparison;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField
        id={`${idPrefix}-comparison-mode`}
        label="Compare output as"
        hint={
          assessmentType === "function"
            ? "Function calls need the structural mode."
            : assessmentType === "output_match" ||
                assessmentType === "test_suite"
              ? "Output is compared as text."
              : undefined
        }
        error={errs?.mode?.message}
      >
        <Select
          id={`${idPrefix}-comparison-mode`}
          aria-invalid={!!errs?.mode}
          {...reg("comparison.mode")}
        >
          {COMPARISON_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField
        id={`${idPrefix}-comparison-tolerance`}
        label="Numeric tolerance"
        optional
        hint="Structural comparison only: numbers this close count as equal."
        error={errs?.numericTolerance?.message}
      >
        <Input
          id={`${idPrefix}-comparison-tolerance`}
          inputMode="decimal"
          aria-invalid={!!errs?.numericTolerance}
          {...reg("comparison.numericTolerance")}
        />
      </FormField>
      <Checkbox
        label="Case-sensitive"
        description="Upper and lower case must match."
        {...reg("comparison.caseSensitive")}
      />
    </div>
  );
}
