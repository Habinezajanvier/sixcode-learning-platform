import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Select } from "@/app/components/ui/select";
import {
  DIFFICULTIES,
  EXERCISE_TYPE_OPTIONS,
  EXERCISE_VISIBILITY_OPTIONS,
} from "@/app/lib/content";
import type { ExerciseFormValues } from "@/app/lib/zod-schema";
import { StatusField } from "./StatusField";

interface ExerciseSettingsFieldsProps {
  register: UseFormRegister<ExerciseFormValues>;
  errors: FieldErrors<ExerciseFormValues>;
  /** The module's lessons, which the exercise may belong to. */
  lessons: Pick<ILessonSummary, "id" | "title">[];
  /** Editing screens change the status from their header instead. */
  withStatus: boolean;
}

const capitalise = (value: string) => value[0].toUpperCase() + value.slice(1);

/** How an exercise is classified, where it appears, and its marks and limits. */
export function ExerciseSettingsFields({
  register,
  errors,
  lessons,
  withStatus,
}: ExerciseSettingsFieldsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField id="exercise-difficulty" label="Difficulty">
        <Select id="exercise-difficulty" {...register("difficulty")}>
          {DIFFICULTIES.map((d) => (
            <option key={d} value={d}>
              {capitalise(d)}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField id="exercise-type" label="Exercise type">
        <Select id="exercise-type" {...register("exerciseType")}>
          {EXERCISE_TYPE_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      {withStatus && (
        <StatusField id="exercise-status" registration={register("status")} />
      )}
      <FormField id="exercise-visibility" label="Appears in">
        <Select id="exercise-visibility" {...register("visibility")}>
          {EXERCISE_VISIBILITY_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField
        id="exercise-lesson"
        label="Lesson"
        optional
        hint="The lesson of this module it practises."
      >
        <Select id="exercise-lesson" {...register("lessonId")}>
          <option value="">No lesson</option>
          {lessons.map((lesson) => (
            <option key={lesson.id} value={lesson.id}>
              {lesson.title}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField
        id="exercise-max-score"
        label="Maximum marks"
        required
        error={errors.maxScore?.message}
      >
        <Input
          id="exercise-max-score"
          inputMode="decimal"
          aria-invalid={!!errors.maxScore}
          {...register("maxScore")}
        />
      </FormField>
      <FormField
        id="exercise-time-limit"
        label="Time limit (ms)"
        optional
        hint="Leave empty to use each language's limit."
        error={errors.timeLimit?.message}
      >
        <Input
          id="exercise-time-limit"
          inputMode="numeric"
          aria-invalid={!!errors.timeLimit}
          {...register("timeLimit")}
        />
      </FormField>
      <FormField
        id="exercise-memory-limit"
        label="Memory limit (MB)"
        optional
        hint="Leave empty to use each language's limit."
        error={errors.memoryLimit?.message}
      >
        <Input
          id="exercise-memory-limit"
          inputMode="numeric"
          aria-invalid={!!errors.memoryLimit}
          {...register("memoryLimit")}
        />
      </FormField>
    </div>
  );
}
