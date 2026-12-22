export const modules: IModule[] = [
  {
    id: 4,
    courseId: 3,
    title: "Python basics",
    summary: "Values, lists and the functions that work with them.",
    position: 1,
  },
];

export const lessons: ILesson[] = [
  {
    id: 7,
    moduleId: 4,
    slug: "values-and-lists",
    title: "Values and lists",
    durationMinutes: 12,
    position: 1,
    content: [
      {
        type: "paragraph",
        text: "Python has no `let` or `const` — assigning a name creates the variable. Lists hold ordered collections of values.",
      },
      {
        type: "code",
        language: "python",
        code: `name = "Kofi"\nscores = [72, 88, 95]\n\nscores.append(64)\nprint(name, len(scores))  # Kofi 4`,
      },
      {
        type: "callout",
        variant: "info",
        title: "Indentation matters",
        text: "Python uses indentation, not braces, to group code. Four spaces per level is the convention.",
      },
    ],
  },
  {
    id: 8,
    moduleId: 4,
    slug: "functions-in-python",
    title: "Functions in Python",
    durationMinutes: 14,
    position: 2,
    content: [
      {
        type: "paragraph",
        text: "Define a function with `def`. Type hints are optional but make your intent clear.",
      },
      {
        type: "code",
        language: "python",
        code: `def average(numbers: list[float]) -> float:\n    return sum(numbers) / len(numbers)\n\nprint(average([72, 88, 95]))`,
      },
    ],
  },
];

export const exercises: IExercise[] = [
  {
    id: 8,
    lessonId: 8,
    title: "Highest score",
    prompt: "Find the largest number in a list without `max()`.",
    instructions: [
      "Complete `highest(scores)` with a `for` loop.",
      "Return `None` for an empty list.",
    ],
    hints: ["Start with the first item and compare each other item to it."],
    difficulty: "beginner",
    language: "python",
    entryFile: "main.py",
    position: 1,
    files: [
      {
        name: "main.py",
        language: "python",
        starterCode: `def highest(scores):\n    # Your code here\n    pass\n\n\nprint(highest([72, 88, 95, 64]))  # 95\nprint(highest([]))  # None\n`,
      },
    ],
  },
];
