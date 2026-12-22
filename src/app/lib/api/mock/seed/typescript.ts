export const modules: IModule[] = [
  {
    id: 3,
    courseId: 2,
    title: "Types in practice",
    summary: "Annotate values and describe the shape of your data.",
    position: 1,
  },
];

export const lessons: ILesson[] = [
  {
    id: 5,
    moduleId: 3,
    slug: "type-annotations",
    title: "Type annotations",
    durationMinutes: 12,
    position: 1,
    content: [
      {
        type: "paragraph",
        text: "TypeScript is JavaScript with types. You annotate a value with `: type`, and the compiler checks every use of it.",
      },
      {
        type: "code",
        language: "typescript",
        code: `let count: number = 0;\nconst title: string = "SixCode";\n\nfunction area(width: number, height: number): number {\n  return width * height;\n}`,
      },
      {
        type: "callout",
        variant: "info",
        title: "Let inference work",
        text: "TypeScript infers most types on its own. Annotate function parameters and public APIs; skip the obvious ones.",
      },
    ],
  },
  {
    id: 6,
    moduleId: 3,
    slug: "interfaces",
    title: "Interfaces",
    durationMinutes: 15,
    position: 2,
    content: [
      {
        type: "paragraph",
        text: "An interface names the shape of an object, so every function that handles it agrees on which fields exist.",
      },
      {
        type: "code",
        language: "typescript",
        code: `interface Learner {\n  name: string;\n  completedLessons: number;\n  mentor?: string;\n}`,
      },
    ],
  },
];

export const exercises: IExercise[] = [
  {
    id: 6,
    lessonId: 5,
    title: "Type a function",
    prompt: "Add parameter and return types to an untyped function.",
    instructions: [
      "Annotate both parameters of `discount` as numbers.",
      "Annotate the return type.",
      "Hover the call in the editor to see the inferred result.",
    ],
    hints: ["The return type goes after the parameter list: `): number`."],
    difficulty: "beginner",
    language: "typescript",
    entryFile: "index.ts",
    position: 1,
    files: [
      {
        name: "index.ts",
        language: "typescript",
        starterCode: `function discount(price, percent) {\n  return price - (price * percent) / 100;\n}\n\nconsole.log(discount(2000, 15));\n`,
      },
    ],
  },
  {
    id: 7,
    lessonId: 6,
    title: "Describe a learner",
    prompt: "Use an interface shared across two files.",
    instructions: [
      "Read the `Learner` interface in `types.ts` — it is read-only.",
      "In `index.ts`, implement `summary(learner)` so it returns `Name — N lessons`.",
      "Add a learner with a mentor and log both summaries.",
    ],
    hints: [
      "Access fields with dot notation: `learner.name`.",
      "Optional fields may be `undefined` — check before using `mentor`.",
    ],
    difficulty: "intermediate",
    language: "typescript",
    entryFile: "index.ts",
    position: 1,
    files: [
      {
        name: "index.ts",
        language: "typescript",
        starterCode: `import type { Learner } from "./types";\n\nfunction summary(learner: Learner): string {\n  // Your code here\n  return "";\n}\n\nconst amina: Learner = { name: "Amina", completedLessons: 12 };\nconsole.log(summary(amina));\n`,
      },
      {
        name: "types.ts",
        language: "typescript",
        readOnly: true,
        starterCode: `export interface Learner {\n  name: string;\n  completedLessons: number;\n  mentor?: string;\n}\n`,
      },
    ],
  },
];
