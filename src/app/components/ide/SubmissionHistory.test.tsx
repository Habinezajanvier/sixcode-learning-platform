import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "@/test/render";
import { SubmissionHistory } from "./SubmissionHistory";

const api = vi.hoisted(() => ({
  submissions: {
    list: vi.fn(),
    get: vi.fn(),
    results: vi.fn(),
    cancel: vi.fn(),
  },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const EXERCISE_ID = "00000000-0000-4000-8000-000000000e01";
const id = (n: number) => `00000000-0000-4000-8000-0000000000a${n}`;
const ago = (minutes: number) =>
  new Date(Date.now() - minutes * 60_000).toISOString();

const summary = (
  n: number,
  overrides: Partial<ISubmissionSummary> = {},
): ISubmissionSummary => ({
  id: id(n),
  createdAt: ago(n),
  updatedAt: ago(n),
  exerciseId: EXERCISE_ID,
  context: "practice",
  attemptNumber: n,
  status: "accepted",
  score: 10,
  maxScore: 10,
  passed: true,
  submittedAt: ago(10 - n),
  completedAt: ago(9 - n),
  executionProfile: { id: "p1", language: "python", languageVersion: "3.12" },
  exercise: { id: EXERCISE_ID, title: "Sum" },
  ...overrides,
});

const feedback = (
  overrides: Partial<IAssessmentFeedback> = {},
): IAssessmentFeedback => ({
  status: "completed",
  visibility: "summary",
  gradingStrategy: "partial",
  score: 4,
  maxScore: 10,
  percentage: 40,
  passed: false,
  failureReason: null,
  message: null,
  feedback: "Check the empty list.",
  evaluatedAt: ago(5),
  ...overrides,
});

const result = (
  n: number,
  overrides: Partial<IAssessmentResultSummary> = {},
): IAssessmentResultSummary => ({
  id: `r${n}`,
  current: false,
  executionAttempt: n,
  status: "completed",
  score: 4,
  maxScore: 10,
  percentage: 40,
  passed: false,
  failureReason: null,
  message: null,
  feedback: null,
  evaluatedAt: ago(n),
  createdAt: ago(n),
  ...overrides,
});

const ok = <T,>(data: T) => ({ success: true, data });

beforeEach(() => {
  vi.clearAllMocks();
  api.submissions.list.mockResolvedValue({
    data: [
      summary(2, { status: "rejected", score: 4, passed: false }),
      summary(1, { status: "running", score: null, maxScore: null }),
    ],
    meta: { page: 1, limit: 10, total: 2, hasNext: false },
  });
  api.submissions.get.mockResolvedValue(
    ok({
      ...summary(2, { status: "rejected", score: 4, passed: false }),
      sourceSnapshot: [],
      feedback: null,
      execution: {
        status: "succeeded",
        startedAt: ago(8),
        completedAt: ago(8),
      },
      contest: null,
      assessment: feedback(),
    }),
  );
  api.submissions.results.mockResolvedValue(ok([result(1)]));
});

describe("SubmissionHistory", () => {
  it("lists each attempt's date, language, status and marks", async () => {
    renderWithRouter(<SubmissionHistory exerciseId={EXERCISE_ID} />);

    const list = await screen.findByRole("list", { name: "Submissions" });
    const [second, first] = within(list).getAllByRole("listitem");
    expect(second).toHaveTextContent("Attempt 2");
    expect(second).toHaveTextContent("Python 3.12");
    expect(second).toHaveTextContent("8 minutes ago");
    expect(second).toHaveTextContent("4/10");
    expect(second).toHaveTextContent("Rejected");
    expect(first).toHaveTextContent("No marks yet");
  });

  it("opens an attempt with its execution and assessment, then returns to the list", async () => {
    const user = userEvent.setup();
    renderWithRouter(<SubmissionHistory exerciseId={EXERCISE_ID} />);

    await user.click(await screen.findByRole("button", { name: /Attempt 2/ }));

    const attempt = await screen.findByRole("region", { name: "Attempt 2" });
    expect(api.submissions.get).toHaveBeenCalledWith(id(2), expect.anything());
    expect(
      within(attempt).getByRole("region", { name: "Server execution" }),
    ).toBeInTheDocument();
    const assessment = within(attempt).getByRole("region", {
      name: "Assessment",
    });
    expect(assessment).toHaveTextContent("4/10 (40%)");
    expect(assessment).toHaveTextContent("Check the empty list.");
    expect(screen.getByRole("button", { name: "All attempts" })).toHaveFocus();
    // A single assessment is the one above; no history to list.
    await waitFor(() => expect(api.submissions.results).toHaveBeenCalled());
    expect(
      screen.queryByRole("region", { name: "Assessment history" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "All attempts" }));

    expect(
      await screen.findByRole("button", { name: /Attempt 2/ }),
    ).toHaveFocus();
  });

  it("keeps every assessment of a re-assessed attempt", async () => {
    api.submissions.results.mockResolvedValue(
      ok([
        result(1, {
          status: "error",
          score: null,
          percentage: null,
          passed: null,
          message:
            "Your submission could not be assessed because of a platform problem. This does not count against you.",
        }),
        result(2, { current: true, feedback: "Better now." }),
      ]),
    );
    const user = userEvent.setup();
    renderWithRouter(<SubmissionHistory exerciseId={EXERCISE_ID} />);

    await user.click(await screen.findByRole("button", { name: /Attempt 2/ }));

    const history = await screen.findByRole("region", {
      name: "Assessment history",
    });
    expect(history).toHaveTextContent("assessed 2 times");
    const first = within(history).getByRole("listitem", {
      name: "Assessment 1",
    });
    expect(first).toHaveTextContent("Couldn't be assessed");
    expect(first).toHaveTextContent("No marks");
    const current = within(history).getByRole("listitem", {
      name: "Assessment 2 (current)",
    });
    expect(current).toHaveTextContent("4/10 (40%)");
    expect(current).toHaveTextContent("Better now.");
  });

  it("offers a retry when an attempt can't be loaded", async () => {
    api.submissions.get.mockRejectedValue(new Error("offline"));
    const user = userEvent.setup();
    renderWithRouter(<SubmissionHistory exerciseId={EXERCISE_ID} />);

    await user.click(await screen.findByRole("button", { name: /Attempt 2/ }));

    expect(
      await screen.findByRole("button", { name: /try again|retry/i }),
    ).toBeInTheDocument();
  });
});
