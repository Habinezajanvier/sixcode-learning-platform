export const modules: IModule[] = [
  {
    id: 5,
    courseId: 4,
    title: "Querying data",
    summary: "Select, filter and summarise rows from a table.",
    position: 1,
  },
];

export const lessons: ILesson[] = [
  {
    id: 9,
    moduleId: 5,
    slug: "select-and-where",
    title: "SELECT and WHERE",
    durationMinutes: 10,
    position: 1,
    content: [
      {
        type: "paragraph",
        text: "`SELECT` picks columns, `FROM` names the table and `WHERE` keeps only the rows that match a condition.",
      },
      {
        type: "code",
        language: "sql",
        code: `SELECT name, city\nFROM learners\nWHERE city = 'Kigali';`,
      },
    ],
  },
  {
    id: 10,
    moduleId: 5,
    slug: "group-by",
    title: "GROUP BY and aggregates",
    durationMinutes: 15,
    position: 2,
    content: [
      {
        type: "paragraph",
        text: "Aggregates such as `COUNT`, `SUM` and `AVG` collapse many rows into one. `GROUP BY` computes them per group.",
      },
      {
        type: "code",
        language: "sql",
        code: `SELECT city, COUNT(*) AS learners\nFROM learners\nGROUP BY city\nORDER BY learners DESC;`,
      },
      {
        type: "callout",
        variant: "warning",
        title: "Filter groups with HAVING",
        text: "`WHERE` runs before grouping. To filter on an aggregate, use `HAVING COUNT(*) > 10`.",
      },
    ],
  },
];

export const exercises: IExercise[] = [
  {
    id: 9,
    lessonId: 9,
    title: "Active learners",
    prompt: "Select learners who joined this year.",
    instructions: [
      "Select `name` and `joined_at` from `learners`.",
      "Keep only rows where `joined_at` is on or after `2026-01-01`.",
    ],
    hints: ["Dates compare like strings in ISO format: `>= '2026-01-01'`."],
    difficulty: "beginner",
    language: "sql",
    entryFile: "query.sql",
    position: 1,
    files: [
      {
        name: "query.sql",
        language: "sql",
        starterCode: `-- Learners who joined in 2026\nSELECT\nFROM learners;\n`,
      },
    ],
  },
  {
    id: 10,
    lessonId: 10,
    title: "Learners per city",
    prompt: "Count learners in each city and rank the cities.",
    instructions: [
      "Group `learners` by `city`.",
      "Count the rows in each group as `total`.",
      "Order from the largest city to the smallest.",
    ],
    hints: ["`ORDER BY total DESC` sorts largest first."],
    difficulty: "intermediate",
    language: "sql",
    entryFile: "query.sql",
    position: 1,
    files: [
      {
        name: "query.sql",
        language: "sql",
        starterCode: `-- Learners per city, largest first\n`,
      },
    ],
  },
];
