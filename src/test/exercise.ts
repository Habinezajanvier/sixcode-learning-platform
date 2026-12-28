export const EXERCISE_ID = "00000000-0000-4000-8000-000000000001";
export const MODULE_ID = "00000000-0000-4000-8000-000000000002";
export const COURSE_ID = "00000000-0000-4000-8000-000000000003";

/** A starter file whose content names it, so tests can tell files apart in the editor. */
export const exerciseFile = (
  filePath: string,
  overrides: Partial<IExerciseFile> = {},
) =>
  ({
    id: filePath,
    filePath,
    content: `// ${filePath}`,
    exerciseLanguageId: null,
    isEntryPoint: false,
    isReadOnly: false,
    isRequired: false,
    ...overrides,
  }) as IExerciseFile;

/** A browser-run JavaScript exercise worth 10 marks, with the given starter files. */
export const browserExercise = (files: IExerciseFile[]) =>
  ({
    id: EXERCISE_ID,
    moduleId: MODULE_ID,
    title: "FizzBuzz",
    description: "Print the numbers.",
    samples: [],
    difficulty: "beginner",
    exerciseType: "coding",
    maxScore: 10,
    languages: [
      {
        id: "l1",
        isDefault: true,
        executionProfile: {
          language: "javascript",
          languageVersion: "ES2022",
          runtimeType: "browser",
        },
      },
    ],
    files,
  }) as unknown as IExerciseDetail;
