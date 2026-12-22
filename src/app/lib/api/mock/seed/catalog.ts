export const paths: ILearningPath[] = [
  {
    id: 1,
    slug: "frontend-developer",
    title: "Frontend Developer",
    summary:
      "Go from your first variable to typed, production-ready JavaScript for the browser.",
    difficulty: "beginner",
    estimatedHours: 40,
    tags: ["JavaScript", "TypeScript", "Web"],
    position: 1,
  },
  {
    id: 2,
    slug: "python-and-data",
    title: "Python & Data",
    summary:
      "Learn Python fundamentals, then query and analyse real datasets with SQL.",
    difficulty: "beginner",
    estimatedHours: 32,
    tags: ["Python", "SQL", "Data"],
    position: 2,
  },
];

export const courses: ICourse[] = [
  {
    id: 1,
    pathId: 1,
    slug: "javascript-essentials",
    title: "JavaScript Essentials",
    summary:
      "Variables, functions, conditionals and loops — the building blocks of every program.",
    difficulty: "beginner",
    estimatedHours: 12,
    position: 1,
  },
  {
    id: 2,
    pathId: 1,
    slug: "typescript-fundamentals",
    title: "TypeScript Fundamentals",
    summary:
      "Add types to your JavaScript and let the compiler catch bugs before your users do.",
    difficulty: "intermediate",
    estimatedHours: 10,
    position: 2,
  },
  {
    id: 3,
    pathId: 2,
    slug: "python-foundations",
    title: "Python Foundations",
    summary:
      "Write readable Python: values, collections and the functions that tie them together.",
    difficulty: "beginner",
    estimatedHours: 12,
    position: 1,
  },
  {
    id: 4,
    pathId: 2,
    slug: "sql-for-analysts",
    title: "SQL for Analysts",
    summary:
      "Ask questions of your data with SELECT, filters, grouping and aggregates.",
    difficulty: "beginner",
    estimatedHours: 8,
    position: 2,
  },
];
