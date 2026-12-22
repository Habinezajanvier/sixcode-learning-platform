export const modules: IModule[] = [
  {
    id: 1,
    courseId: 1,
    title: "Getting started",
    summary: "Store values and package logic into reusable functions.",
    position: 1,
  },
  {
    id: 2,
    courseId: 1,
    title: "Control flow",
    summary: "Make decisions and repeat work with conditionals and loops.",
    position: 2,
  },
];

export const lessons: ILesson[] = [
  {
    id: 1,
    moduleId: 1,
    slug: "variables-and-types",
    title: "Variables and types",
    durationMinutes: 12,
    position: 1,
    content: [
      {
        type: "paragraph",
        text: "A variable is a named box that holds a value. JavaScript gives you two ways to declare one: `const` for values that never get reassigned, and `let` for values that do.",
      },
      {
        type: "code",
        language: "javascript",
        code: `const name = "Amina";\nlet score = 0;\n\nscore = score + 10;\nconsole.log(name, score); // Amina 10`,
      },
      { type: "heading", text: "Primitive types" },
      {
        type: "paragraph",
        text: "Every value has a type. The ones you will use daily are strings, numbers, booleans, `null` and `undefined`. Use `typeof` to inspect a value's type at runtime.",
      },
      {
        type: "callout",
        variant: "info",
        title: "Prefer const",
        text: "Reach for `const` first and switch to `let` only when you need to reassign. It makes your intent obvious to the next reader.",
      },
    ],
  },
  {
    id: 2,
    moduleId: 1,
    slug: "functions",
    title: "Functions",
    durationMinutes: 15,
    position: 2,
    content: [
      {
        type: "paragraph",
        text: "Functions bundle a piece of logic behind a name so you can run it as many times as you like, with different inputs each time.",
      },
      {
        type: "code",
        language: "javascript",
        code: `function greet(name) {\n  return \`Hello, \${name}!\`;\n}\n\nconst double = (n) => n * 2;\n\nconsole.log(greet("Kofi")); // Hello, Kofi!\nconsole.log(double(21)); // 42`,
      },
      {
        type: "callout",
        variant: "warning",
        title: "Return, don't log",
        text: "A function that logs its result can't be reused. Return the value and let the caller decide what to do with it.",
      },
    ],
  },
  {
    id: 3,
    moduleId: 2,
    slug: "conditionals",
    title: "Conditionals",
    durationMinutes: 10,
    position: 1,
    content: [
      {
        type: "paragraph",
        text: "`if`, `else if` and `else` let your program take different paths depending on a condition.",
      },
      {
        type: "code",
        language: "javascript",
        code: `function grade(score) {\n  if (score >= 80) return "A";\n  else if (score >= 60) return "B";\n  else return "C";\n}`,
      },
    ],
  },
  {
    id: 4,
    moduleId: 2,
    slug: "loops",
    title: "Loops",
    durationMinutes: 14,
    position: 2,
    content: [
      {
        type: "paragraph",
        text: "Loops repeat a block of code. Use `for...of` to walk through every item of an array.",
      },
      {
        type: "code",
        language: "javascript",
        code: `const prices = [1200, 450, 3000];\nlet total = 0;\n\nfor (const price of prices) {\n  total += price;\n}\n\nconsole.log(total); // 4650`,
      },
      {
        type: "callout",
        variant: "success",
        title: "Next up",
        text: "Once loops feel natural, try array methods such as `map`, `filter` and `reduce` — they express the same ideas with less code.",
      },
    ],
  },
];

export const exercises: IExercise[] = [
  {
    id: 1,
    lessonId: 1,
    title: "Swap two values",
    prompt: "Practise `let` by swapping the values of two variables.",
    instructions: [
      "Declare `a` with the value `5` and `b` with the value `9`.",
      "Swap them so that `a` holds 9 and `b` holds 5.",
      "Log both variables to check your answer.",
    ],
    hints: [
      "You will need a third, temporary variable.",
      "Destructuring works too: `[a, b] = [b, a]`.",
    ],
    difficulty: "beginner",
    language: "javascript",
    entryFile: "main.js",
    position: 1,
    files: [
      {
        name: "main.js",
        language: "javascript",
        starterCode: `let a = 5;\nlet b = 9;\n\n// Swap a and b here\n\nconsole.log("a =", a, "b =", b);\n`,
      },
    ],
  },
  {
    id: 2,
    lessonId: 2,
    title: "Celsius to Fahrenheit",
    prompt: "Write a function that converts a temperature.",
    instructions: [
      "Complete `toFahrenheit(celsius)` using `F = C × 9 / 5 + 32`.",
      "Return the result — don't log it inside the function.",
      "Run the file and check the logged values.",
    ],
    hints: ["`toFahrenheit(100)` should return `212`."],
    difficulty: "beginner",
    language: "javascript",
    entryFile: "main.js",
    position: 1,
    files: [
      {
        name: "main.js",
        language: "javascript",
        starterCode: `function toFahrenheit(celsius) {\n  // Your code here\n}\n\nconsole.log(toFahrenheit(0)); // 32\nconsole.log(toFahrenheit(100)); // 212\n`,
      },
    ],
  },
  {
    id: 3,
    lessonId: 2,
    title: "Build a greeting",
    prompt: "Combine two parameters into a single string.",
    instructions: [
      "Write `fullGreeting(first, last)` that returns `Hello, First Last!`.",
      "Use a template literal.",
    ],
    hints: ["Template literals use backticks: `` `Hello, ${first}` ``."],
    difficulty: "beginner",
    language: "javascript",
    entryFile: "main.js",
    position: 2,
    files: [
      {
        name: "main.js",
        language: "javascript",
        starterCode: `function fullGreeting(first, last) {\n  // Your code here\n}\n\nconsole.log(fullGreeting("Ada", "Lovelace"));\n`,
      },
    ],
  },
  {
    id: 4,
    lessonId: 3,
    title: "FizzBuzz check",
    prompt: "Return the right word for a single number.",
    instructions: [
      "Return `FizzBuzz` for multiples of both 3 and 5.",
      "Return `Fizz` for multiples of 3 and `Buzz` for multiples of 5.",
      "Otherwise return the number itself.",
    ],
    hints: [
      "Check the FizzBuzz case first — order matters.",
      "`n % 3 === 0` is true when `n` is a multiple of 3.",
    ],
    difficulty: "beginner",
    language: "javascript",
    entryFile: "main.js",
    position: 1,
    files: [
      {
        name: "main.js",
        language: "javascript",
        starterCode: `function fizzBuzz(n) {\n  // Your code here\n}\n\nfor (const n of [3, 5, 15, 7]) {\n  console.log(n, fizzBuzz(n));\n}\n`,
      },
    ],
  },
  {
    id: 5,
    lessonId: 4,
    title: "Sum an array",
    prompt: "Add up every number in an array with a loop.",
    instructions: [
      "Complete `sum(numbers)` with a `for...of` loop.",
      "An empty array should return `0`.",
    ],
    hints: ["Start a `total` at 0 and add each number to it."],
    difficulty: "beginner",
    language: "javascript",
    entryFile: "main.js",
    position: 1,
    files: [
      {
        name: "main.js",
        language: "javascript",
        starterCode: `function sum(numbers) {\n  // Your code here\n}\n\nconsole.log(sum([1, 2, 3, 4])); // 10\nconsole.log(sum([])); // 0\n`,
      },
    ],
  },
];
