import { canSubmit, entryFile, languageFiles } from "@/app/lib/exercise";
import { normalizePath } from "@/app/lib/workspaceFiles";
import type {
  ExerciseFileFormValues,
  ExerciseFormValues,
} from "@/app/lib/zod-schema";

const text = (n: number | null | undefined) => (n == null ? "" : String(n));

/** The details form's starting values: the exercise's own, or a new draft's. */
export function exerciseFormValues(
  exercise?: IManagedExercise,
): ExerciseFormValues {
  return {
    title: exercise?.title ?? "",
    description: exercise?.description ?? "",
    instructions: exercise?.instructions ?? "",
    inputDescription: exercise?.inputDescription ?? "",
    outputDescription: exercise?.outputDescription ?? "",
    difficulty: exercise?.difficulty ?? "beginner",
    exerciseType: exercise?.exerciseType ?? "coding",
    status: exercise?.status ?? "draft",
    visibility: exercise?.visibility ?? "public",
    lessonId: exercise?.lessonId ?? "",
    maxScore: text(exercise?.maxScore ?? 100),
    timeLimit: text(exercise?.timeLimit),
    memoryLimit: text(exercise?.memoryLimit),
    samples: (exercise?.samples ?? []).map((s) => ({
      input: s.input,
      output: s.output,
      explanation: s.explanation ?? "",
    })),
  };
}

/** The request body for the exercise's own fields; cleared optional fields are sent as null. */
export function exerciseBody(
  values: ExerciseFormValues,
): Omit<ExerciseBody, "moduleId"> {
  return {
    title: values.title,
    description: values.description,
    instructions: values.instructions,
    inputDescription: values.inputDescription || null,
    outputDescription: values.outputDescription || null,
    difficulty: values.difficulty,
    exerciseType: values.exerciseType,
    status: values.status,
    visibility: values.visibility,
    lessonId: values.lessonId || null,
    maxScore: Number(values.maxScore),
    timeLimit: values.timeLimit ? Number(values.timeLimit) : null,
    memoryLimit: values.memoryLimit ? Number(values.memoryLimit) : null,
    samples: values.samples.map(({ explanation, ...sample }) => ({
      ...sample,
      ...(explanation && { explanation }),
    })),
  };
}

/** A starter file's form values: its own, or a new file's in `languageId` ("" for shared). */
export function fileFormValues(
  file: IExerciseFile | undefined,
  languageId: string,
): ExerciseFileFormValues {
  return {
    filePath: file?.filePath ?? "",
    exerciseLanguageId: file ? (file.exerciseLanguageId ?? "") : languageId,
    language: file?.language ?? "",
    content: file?.content ?? "",
    isEntryPoint: file?.isEntryPoint ?? false,
    isReadOnly: file?.isReadOnly ?? false,
    isRequired: file?.isRequired ?? false,
  };
}

/** The request body for a starter file, with its path in canonical form. */
export function fileBody(values: ExerciseFileFormValues): ExerciseFileBody {
  return {
    filePath: normalizePath(values.filePath) ?? values.filePath,
    exerciseLanguageId: values.exerciseLanguageId || null,
    content: values.content,
    ...(values.language && { language: values.language }),
    isEntryPoint: values.isEntryPoint,
    isReadOnly: values.isReadOnly,
    isRequired: values.isRequired,
  };
}

/**
 * What would stop learners opening or submitting the exercise. These are warnings:
 * the backend publishes an exercise whatever its state.
 */
export function exerciseReadiness(exercise: IManagedExercise): string[] {
  if (!exercise.languages.length) {
    return ["Add a language, so learners can open the exercise."];
  }
  const issues = exercise.languages.flatMap((language) => {
    const files = languageFiles(exercise, language.id);
    const name = language.executionProfile.name;
    if (!files.length) return [`${name} has no starter files.`];
    return entryFile(files)?.isEntryPoint
      ? []
      : [`${name} has no file marked as the entry point.`];
  });
  if (exercise.languages.some(canSubmit) && !exercise.assessmentProfileId) {
    issues.push(
      "Submissions can't be assessed until you choose an assessment profile under Grading.",
    );
  }
  return issues;
}
