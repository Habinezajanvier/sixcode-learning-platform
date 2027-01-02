/** Illustrative data for the landing page's workspace: nothing here runs or is fetched. */
export interface SampleFile {
  path: string;
  code: string;
  /** The line this attempt turns on, from 1. */
  focusLine?: number;
}

export interface SampleAttempt {
  id: string;
  label: string;
  files: SampleFile[];
  output: string;
  passed: boolean;
  tests: ITestFeedback[];
}

const MAIN: SampleFile = {
  path: "main.js",
  code: `import { greet } from "./greet.js";

console.log(greet("World"));`,
};

const greetFile = (expression: string): SampleFile => ({
  path: "greet.js",
  code: `// Greet someone by name,
// or the world without one.
export function greet(name) {
  return \`Hello, \${${expression}}!\`;
}`,
  focusLine: 4,
});

const test = (
  position: number,
  fields: Partial<ITestFeedback>,
): ITestFeedback => ({
  position,
  title: null,
  isHidden: false,
  status: "passed",
  failureReason: null,
  marksAwarded: 1,
  maxMarks: 1,
  message: null,
  ...fields,
});

const greetsByName = test(1, {
  title: "Greets by name",
  invocation: { functionName: "greet", arguments: ["Ada"] },
  expected: { value: "Hello, Ada!" },
  actual: { value: "Hello, Ada!" },
});
const noName = {
  title: "Greets the world with no name",
  invocation: { functionName: "greet", arguments: [""] },
  expected: { value: "Hello, World!" },
};
const hidden = test(3, { isHidden: true });

export const SAMPLE_EXERCISE = {
  title: "Say hello",
  task: "Write a greet function that welcomes someone by name, or the world when no name is given.",
};

export const SAMPLE_ATTEMPTS: SampleAttempt[] = [
  {
    id: "1",
    label: "Attempt 1",
    files: [greetFile("name"), MAIN],
    output: "Hello, World!",
    passed: false,
    tests: [
      greetsByName,
      test(2, {
        ...noName,
        status: "failed",
        failureReason: "wrong_answer",
        marksAwarded: 0,
        actual: { value: "Hello, !" },
      }),
      hidden,
    ],
  },
  {
    id: "2",
    label: "Attempt 2",
    files: [greetFile('name || "World"'), MAIN],
    output: "Hello, World!",
    passed: true,
    tests: [
      greetsByName,
      test(2, { ...noName, actual: { value: "Hello, World!" } }),
      hidden,
    ],
  },
];
