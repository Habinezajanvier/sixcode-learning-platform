import { describe, expect, it } from "vitest";
import {
  exerciseBody,
  exerciseFormValues,
  exerciseReadiness,
  fileBody,
  fileFormValues,
} from "./exerciseForm";
import { exerciseSchema, exerciseFileSchema } from "./zod-schema";

const language = (
  id: string,
  runtimeType: RuntimeType,
  name = id,
): IExerciseLanguage =>
  ({
    id,
    executionProfileId: `p-${id}`,
    isDefault: false,
    position: 0,
    executionProfile: { name, language: "python", runtimeType },
  }) as IExerciseLanguage;

const file = (
  filePath: string,
  exerciseLanguageId: string | null,
  isEntryPoint = false,
): IExerciseFile =>
  ({
    id: filePath,
    filePath,
    exerciseLanguageId,
    isEntryPoint,
  }) as IExerciseFile;

const exercise = (over: Partial<IManagedExercise> = {}): IManagedExercise =>
  ({
    id: "e1",
    title: "Sum",
    description: null,
    instructions: null,
    inputDescription: "Two numbers",
    outputDescription: null,
    samples: [{ input: "1 2", output: "3" }],
    difficulty: "beginner",
    exerciseType: "coding",
    status: "draft",
    visibility: "public",
    lessonId: null,
    maxScore: 12.5,
    timeLimit: 2000,
    memoryLimit: null,
    languages: [],
    files: [],
    assessmentProfileId: null,
    ...over,
  }) as IManagedExercise;

describe("exercise form", () => {
  it("round-trips an exercise, sending cleared fields as null", () => {
    const values = exerciseFormValues(exercise());
    expect(values).toMatchObject({
      description: "",
      maxScore: "12.5",
      timeLimit: "2000",
      memoryLimit: "",
      samples: [{ input: "1 2", output: "3", explanation: "" }],
    });

    expect(
      exerciseBody({ ...values, inputDescription: "", timeLimit: "" }),
    ).toMatchObject({
      inputDescription: null,
      outputDescription: null,
      lessonId: null,
      maxScore: 12.5,
      timeLimit: null,
      memoryLimit: null,
      samples: [{ input: "1 2", output: "3" }],
    });
  });

  it("checks marks and limits as the backend does", () => {
    const base = exerciseFormValues();
    const issue = (over: object) =>
      exerciseSchema.safeParse({ ...base, title: "T", ...over }).error
        ?.issues[0]?.path[0];

    expect(issue({})).toBeUndefined();
    expect(issue({ maxScore: "0" })).toBe("maxScore");
    expect(issue({ maxScore: "1.234" })).toBe("maxScore");
    expect(issue({ timeLimit: "1.5" })).toBe("timeLimit");
    expect(issue({ memoryLimit: "0" })).toBe("memoryLimit");
    expect(
      issue({
        samples: Array.from({ length: 21 }, () => ({
          input: "",
          output: "",
          explanation: "",
        })),
      }),
    ).toBe("samples");
  });
});

describe("file form", () => {
  it("keeps paths unique within the file's language", () => {
    const schema = exerciseFileSchema(["main.py"]);
    const values = fileFormValues(undefined, "l1");
    expect(values.exerciseLanguageId).toBe("l1");
    expect(schema.safeParse({ ...values, filePath: "./main.py" }).success).toBe(
      false,
    );
    expect(schema.safeParse({ ...values, filePath: "../x.py" }).success).toBe(
      false,
    );
    expect(
      fileBody({
        ...values,
        filePath: "./src//util.py",
        exerciseLanguageId: "",
      }),
    ).toMatchObject({ filePath: "src/util.py", exerciseLanguageId: null });
  });
});

describe("exerciseReadiness", () => {
  it("asks for a language first", () => {
    expect(exerciseReadiness(exercise())).toEqual([
      "Add a language, so learners can open the exercise.",
    ]);
  });

  it("names languages without files or entry point, and missing grading", () => {
    const issues = exerciseReadiness(
      exercise({
        languages: [
          language("py", "container", "Python"),
          language("js", "browser", "JavaScript"),
          language("go", "container", "Go"),
        ],
        files: [file("main.py", "py", true), file("notes.md", "js")],
      }),
    );
    expect(issues).toEqual([
      "JavaScript has no file marked as the entry point.",
      "Go has no starter files.",
      "Submissions can't be assessed until you choose an assessment profile under Grading.",
    ]);
  });

  it("counts a shared entry point for every language", () => {
    expect(
      exerciseReadiness(
        exercise({
          languages: [language("js", "browser")],
          files: [file("index.js", null, true)],
        }),
      ),
    ).toEqual([]);
  });
});
