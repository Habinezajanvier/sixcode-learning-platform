import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationProvider } from "@/app/context/notificationContext";
import { browserExercise, EXERCISE_ID, exerciseFile } from "@/test/exercise";
import { renderRoutes } from "@/test/render";
import { ContestExercise } from "./ContestExercise";

const api = vi.hoisted(() => ({
  contests: {
    get: vi.fn(),
    registration: vi.fn(),
    leaderboard: vi.fn(),
    submissions: vi.fn(),
    submit: vi.fn(),
    exercise: vi.fn(),
  },
  submissions: { get: vi.fn(), results: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));
vi.mock("@/app/components/ui/code-editor", () => ({
  CodeEditor: (props: {
    value?: string;
    onChange?: (code: string) => void;
    "aria-label"?: string;
  }) => (
    <textarea
      aria-label={props["aria-label"]}
      value={props.value}
      onChange={(event) => props.onChange?.(event.target.value)}
    />
  ),
}));
vi.mock("@/app/components/layout/ThemeToggle", () => ({
  ThemeToggle: () => null,
}));
vi.mock("@/app/components/layout/UserMenu", () => ({ UserMenu: () => null }));

const CONTEST_ID = "00000000-0000-4000-8000-0000000000c1";
const CE1 = "00000000-0000-4000-8000-0000000000e1";
const CE2 = "00000000-0000-4000-8000-0000000000e2";
const SUBMISSION_ID = "00000000-0000-4000-8000-0000000000a1";

const contestExercise = (id: string, title: string): IContestExercise => ({
  id,
  exerciseId: EXERCISE_ID,
  maximumScore: 150,
  scoringWeight: 1,
  position: 0,
  exercise: {
    id: EXERCISE_ID,
    title,
    description: null,
    difficulty: "beginner",
    timeLimit: null,
    memoryLimit: null,
  },
});

const contest = (overrides: Partial<IContestDetail> = {}): IContestDetail => ({
  id: CONTEST_ID,
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
  title: "New Year Code Rush",
  description: null,
  instructions: null,
  startAt: "2026-12-31T09:00:00Z",
  endAt: "2026-12-31T15:00:00Z",
  registrationStartAt: null,
  registrationEndAt: null,
  durationMinutes: 120,
  status: "active",
  visibility: "public",
  maxParticipants: null,
  submissionLimit: 5,
  lateSubmissionPolicy: "reject",
  leaderboardVisibility: "live",
  learningPathId: null,
  exercises: [
    contestExercise(CE1, "FizzBuzz"),
    contestExercise(CE2, "Reverse"),
  ],
  ...overrides,
});

/** A Python exercise the backend executes. */
const serverExercise = () => {
  const exercise = browserExercise([
    exerciseFile("main.py", { isEntryPoint: true }),
  ]);
  exercise.languages[0].executionProfile = {
    ...exercise.languages[0].executionProfile,
    language: "python",
    languageVersion: "3.8.1",
    runtimeType: "container",
  };
  return exercise;
};

const registration = (status: ContestParticipantStatus = "active") => ({
  id: "p1",
  status,
  registeredAt: "2026-12-31T08:00:00Z",
  startedAt: "2026-12-31T09:00:00Z",
  deadlineAt: new Date(Date.now() + 3_600_000).toISOString(),
  disqualificationReason: null,
  serverTime: new Date().toISOString(),
});

const page = (data: unknown[]) => ({
  success: true,
  data,
  meta: { page: 1, total: data.length, hasNext: false },
});

const render = (id = CE1) =>
  renderRoutes(
    [
      {
        path: "/learn/contests/:contestId/exercises/:contestExerciseId",
        element: (
          <NotificationProvider>
            <ContestExercise />
          </NotificationProvider>
        ),
      },
      { path: "/learn/contests/:contestId", element: <p>Contest page</p> },
    ],
    `/learn/contests/${CONTEST_ID}/exercises/${id}`,
  );

describe("ContestExercise", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
    api.contests.get.mockResolvedValue({ success: true, data: contest() });
    api.contests.registration.mockResolvedValue(registration());
    api.contests.leaderboard.mockResolvedValue({
      success: true,
      data: {
        scope: "full",
        standings: null,
        serverTime: new Date().toISOString(),
        me: {
          exercises: [
            {
              contestExerciseId: CE1,
              score: 90,
              attempts: 2,
              achievedAt: null,
            },
          ],
        },
      },
    });
    api.contests.submissions.mockResolvedValue(page([]));
    api.contests.exercise.mockImplementation(
      async (_contest: string, id: string) => ({
        success: true,
        data: {
          id,
          position: 0,
          maximumScore: 150,
          exercise: serverExercise(),
        },
      }),
    );
    api.submissions.get.mockResolvedValue({
      success: true,
      data: {
        id: SUBMISSION_ID,
        context: "contest",
        attemptNumber: 3,
        status: "queued",
        score: null,
        maxScore: 10,
        passed: null,
        submittedAt: new Date().toISOString(),
        completedAt: null,
        executionProfile: null,
        sourceSnapshot: [],
        feedback: null,
        execution: null,
        contest: null,
        assessment: null,
      },
    });
  });

  it("marks the workspace as a contest, with the exercise's points and the time left", async () => {
    render();

    expect(
      await screen.findByRole("heading", { name: "FizzBuzz", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("New Year Code Rush")).toBeInTheDocument();
    expect(screen.getAllByText("Contest").length).toBeGreaterThan(0);
    const banner = screen.getByRole("region", { name: "Contest exercise" });
    expect(banner).toHaveTextContent("worth 150 points");
    expect(
      await within(banner).findByText(/Your best: 90 of 150 points/),
    ).toHaveTextContent("2 of 5 submissions used");
    expect(screen.getByText(/^(0|59|1):/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Next exercise: Reverse" }),
    ).toHaveAttribute("href", `/learn/contests/${CONTEST_ID}/exercises/${CE2}`);
  });

  it("submits to the contest, not as practice, and follows the attempt", async () => {
    api.contests.submit.mockResolvedValue({
      success: true,
      data: { id: "cs1", submissionId: SUBMISSION_ID },
    });
    const user = userEvent.setup();
    render();

    await user.type(
      await screen.findByRole("textbox", { name: "Editor for main.py" }),
      "\nprint(1)",
    );
    await user.click(screen.getByRole("button", { name: "Submit" }));

    const [contestId, body, options] = api.contests.submit.mock.calls[0];
    expect(contestId).toBe(CONTEST_ID);
    expect(body).toEqual({
      contestExerciseId: CE1,
      exerciseLanguageId: "l1",
      sourceSnapshot: [{ path: "main.py", content: "// main.py\nprint(1)" }],
    });
    expect(options.idempotencyKey).toEqual(expect.any(String));
    expect(
      await screen.findByRole("region", { name: "Latest submission" }),
    ).toHaveTextContent("Attempt 3");
  });

  it("keeps contest code apart from practice code", async () => {
    localStorage.setItem(
      `exercise-draft:${EXERCISE_ID}:l1`,
      JSON.stringify({ files: { "main.py": "practice()" }, deleted: [] }),
    );
    render();

    expect(
      await screen.findByRole("textbox", { name: "Editor for main.py" }),
    ).toHaveValue("// main.py");
  });

  it("lists this exercise's contest submissions with their points", async () => {
    api.contests.submissions.mockResolvedValue(
      page([
        {
          id: "cs2",
          submissionId: SUBMISSION_ID,
          attemptNumber: 2,
          submittedAt: new Date().toISOString(),
          isLate: false,
          status: "scored",
          score: 90,
          contestExercise: { id: CE1, maximumScore: 150 },
        },
      ]),
    );
    const user = userEvent.setup();
    render();

    await user.click(await screen.findByRole("tab", { name: "History" }));

    const list = await screen.findByRole("list", {
      name: "Contest submissions",
    });
    expect(list).toHaveTextContent("Attempt 2");
    expect(list).toHaveTextContent("90/150 points");
    expect(list).toHaveTextContent("Scored");
    expect(api.contests.submissions).toHaveBeenCalledWith(
      CONTEST_ID,
      expect.objectContaining({ contestExerciseId: CE1 }),
      expect.anything(),
    );
  });

  it("disables Submit once the contest stops accepting work", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({ status: "ended" }),
    });
    render();

    const submit = await screen.findByRole("button", { name: "Submit" });
    expect(submit).toBeDisabled();
    expect(submit).toHaveAttribute(
      "title",
      "The contest isn't accepting submissions",
    );
  });

  it("asks a learner who hasn't registered to register first", async () => {
    api.contests.registration.mockResolvedValue(null);
    render();

    expect(
      await screen.findByText("Register to take part"),
    ).toBeInTheDocument();
    expect(api.contests.exercise).not.toHaveBeenCalled();
  });

  it("says the exercises open when the contest starts", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({ status: "published", exercises: undefined }),
    });
    render();

    expect(await screen.findByText("Not open yet")).toBeInTheDocument();
  });

  it("loads the exercise through the contest, so contest-only exercises open", async () => {
    render();

    expect(
      await screen.findByRole("textbox", { name: "Editor for main.py" }),
    ).toBeInTheDocument();
    expect(api.contests.exercise).toHaveBeenCalledWith(
      CONTEST_ID,
      CE1,
      expect.anything(),
    );
  });

  it("counts the learner's time down against the backend's clock", async () => {
    // The backend is an hour ahead: of the 90 minutes left here, 30 remain.
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({
        endAt: new Date(Date.now() + 5 * 3_600_000).toISOString(),
      }),
    });
    api.contests.registration.mockResolvedValue({
      ...registration(),
      deadlineAt: new Date(Date.now() + 90 * 60_000).toISOString(),
      serverTime: new Date(Date.now() + 60 * 60_000).toISOString(),
    });
    render();

    expect(await screen.findByText(/^(29:\d\d|30:00)$/)).toBeInTheDocument();
  });

  it("tells the learner their time is up, keeping the editor open", async () => {
    api.contests.registration.mockResolvedValue({
      ...registration(),
      deadlineAt: new Date(Date.now() - 60_000).toISOString(),
    });
    render();

    const notice = await screen.findByRole("alert");
    expect(notice).toHaveTextContent("Your time is up");
    expect(notice).toHaveTextContent("New submissions won't be accepted.");
    expect(screen.getByText("Time's up")).toBeInTheDocument();
    expect(
      await screen.findByRole("textbox", { name: "Editor for main.py" }),
    ).toBeInTheDocument();
  });

  it("says when the contest has ended, and stops taking submissions", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({ status: "ended" }),
    });
    render();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "The contest has ended",
    );
    expect(screen.queryByText(/^Time left/)).toBeNull();
  });

  it("keeps a finished contest's exercises to its participants", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({ status: "finalized" }),
    });
    api.contests.registration.mockResolvedValue(null);
    render();

    expect(
      await screen.findByText("For participants only"),
    ).toBeInTheDocument();
    expect(api.contests.exercise).not.toHaveBeenCalled();
  });

  it("says when the backend doesn't know the exercise", async () => {
    api.contests.exercise.mockRejectedValue({
      code: "NOT_FOUND",
      statusCode: 404,
      message: "Contest exercise not found",
    });
    render();

    expect(await screen.findByText("Exercise not found")).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByRole("link", { name: "Back to the contest" }),
      ).toHaveAttribute("href", `/learn/contests/${CONTEST_ID}`),
    );
  });
});
