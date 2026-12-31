import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TestCaseResults } from "./TestCaseResults";

const testCase = (overrides: Partial<ITestFeedback> = {}): ITestFeedback => ({
  position: 1,
  title: "Sums the list",
  isHidden: false,
  status: "passed",
  failureReason: null,
  marksAwarded: 2,
  maxMarks: 2,
  message: null,
  ...overrides,
});

const assessment = (
  overrides: Partial<IAssessmentFeedback> = {},
): IAssessmentFeedback => ({
  status: "completed",
  visibility: "detailed",
  gradingStrategy: "partial",
  score: 2,
  maxScore: 4,
  percentage: 50,
  passed: false,
  failureReason: null,
  message: null,
  feedback: null,
  evaluatedAt: null,
  testCases: [],
  ...overrides,
});

const section = () => screen.getByRole("region", { name: "Test results" });

describe("TestCaseResults", () => {
  it("lists each visible test with its verdict, marks, input and expected result", () => {
    render(
      <TestCaseResults
        assessment={assessment({
          testCases: [
            testCase({ input: "1 2 3", expected: "6" }),
            testCase({
              position: 2,
              title: "Adds",
              status: "failed",
              failureReason: "wrong_answer",
              marksAwarded: 0,
              message: "The result does not match the expected result",
              invocation: { functionName: "add", arguments: [1, 2] },
              expected: { value: 3 },
            }),
          ],
        })}
      />,
    );

    const first = within(section()).getByRole("listitem", {
      name: "Test 1: Sums the list",
    });
    expect(within(first).getByText("Passed")).toBeInTheDocument();
    expect(first).toHaveTextContent("2/2 marks");
    expect(first).toHaveTextContent("Input1 2 3");
    expect(first).toHaveTextContent("Expected output6");

    const second = screen.getByRole("listitem", { name: "Test 2: Adds" });
    expect(within(second).getByText("Wrong answer")).toBeInTheDocument();
    expect(second).toHaveTextContent("0/2 marks");
    expect(second).toHaveTextContent("does not match");
    expect(second).toHaveTextContent("Calladd(1, 2)");
    expect(second).toHaveTextContent("Expected result3");
  });

  it("compares the expected result with what the code produced, side by side", () => {
    render(
      <TestCaseResults
        assessment={assessment({
          testCases: [
            testCase({
              status: "failed",
              failureReason: "wrong_answer",
              expected: "6\n",
              actual: { output: "5\n" },
            }),
            testCase({
              title: "Returns the sum",
              status: "failed",
              failureReason: "wrong_answer",
              invocation: { functionName: "sum", arguments: [[1, 2]] },
              expected: { value: 3 },
              actual: { value: null },
            }),
            testCase({ title: "Quiet", expected: "", actual: { output: "" } }),
          ],
        })}
      />,
    );

    const [output, value, quiet] = screen.getAllByRole("group", {
      name: "Expected and actual",
    });
    expect(output).toHaveTextContent("Expected output6");
    expect(output).toHaveTextContent("Your output5");
    expect(value).toHaveTextContent("Expected result3");
    expect(value).toHaveTextContent("Your resultnull");
    expect(quiet).toHaveTextContent("Expected outputNothing.");
    expect(quiet).toHaveTextContent("Your outputNothing.");
  });

  it("marks the lines that differ, showing differences that can't be seen", () => {
    render(
      <TestCaseResults
        assessment={assessment({
          testCases: [
            testCase({
              status: "failed",
              failureReason: "wrong_answer",
              expected: "Total: 6\nDone\n",
              actual: { output: "Total:  6\nDone" },
            }),
          ],
        })}
      />,
    );

    const group = screen.getByRole("group", { name: "Expected and actual" });
    const marked = within(group).getAllByText("(differs)", { exact: false });
    expect(marked).toHaveLength(4);
    expect(group).toHaveTextContent("Total:··6");
    expect(group).toHaveTextContent("Done↵");
    expect(section()).toHaveTextContent("Marked lines differ");
  });

  it("doesn't mark a passed test's output, which the grader accepted", () => {
    render(
      <TestCaseResults
        assessment={assessment({
          testCases: [testCase({ expected: "6", actual: { output: "6 " } })],
        })}
      />,
    );

    expect(screen.queryByText("(differs)", { exact: false })).toBeNull();
    expect(section()).not.toHaveTextContent("Marked lines differ");
  });

  it("never shows a hidden test's title, input or expected result", () => {
    render(
      <TestCaseResults
        assessment={assessment({
          testCases: [
            testCase({
              isHidden: true,
              title: "Secret title",
              status: "failed",
              failureReason: "wrong_answer",
              marksAwarded: 0,
              input: "secret input",
              expected: "secret expected",
              invocation: { functionName: "secretFn", arguments: [] },
              actual: { output: "secret actual" },
              stderr: "secret stderr",
            }),
          ],
        })}
      />,
    );

    const hidden = screen.getByRole("listitem", { name: "Hidden test 1" });
    expect(within(hidden).getByText("Wrong answer")).toBeInTheDocument();
    expect(hidden).toHaveTextContent("stay private");
    expect(section()).not.toHaveTextContent(/secret/i);
  });

  it("shows a platform problem as one, not as a failure", () => {
    render(
      <TestCaseResults
        assessment={assessment({
          testCases: [
            testCase({
              status: "error",
              failureReason: "infrastructure_error",
            }),
          ],
        })}
      />,
    );
    expect(within(section()).getByText("Couldn't run")).toBeInTheDocument();
  });

  it("says when the exercise shows only marks", () => {
    render(
      <TestCaseResults
        assessment={assessment({
          visibility: "score_only",
          testCases: undefined,
        })}
      />,
    );
    expect(section()).toHaveTextContent("shows only your marks");
    expect(screen.queryByRole("listitem")).not.toBeInTheDocument();
  });

  it("renders nothing before there is an assessment", () => {
    const { container } = render(<TestCaseResults assessment={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
