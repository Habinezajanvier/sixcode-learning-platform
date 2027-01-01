import { screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { ContestDetail } from "./ContestDetail";

const api = vi.hoisted(() => ({
  contests: { get: vi.fn(), registration: vi.fn(), leaderboard: vi.fn() },
  learning: { learningPath: vi.fn() },
  progress: { enrollments: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const CONTEST_ID = "00000000-0000-4000-8000-0000000000c1";

const contest = (overrides: Partial<IContestDetail> = {}): IContestDetail => ({
  id: CONTEST_ID,
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
  title: "Python Sprint",
  description: "Ninety minutes of Python problems.",
  instructions: "Work **alone**.\n\n- Best submission counts",
  startAt: "2027-01-10T10:00:00Z",
  endAt: "2027-01-12T10:00:00Z",
  registrationStartAt: null,
  registrationEndAt: "2027-01-10T10:00:00Z",
  durationMinutes: 90,
  status: "published",
  visibility: "public",
  maxParticipants: 100,
  submissionLimit: 5,
  lateSubmissionPolicy: "accept_unscored",
  leaderboardVisibility: "after_end",
  learningPathId: null,
  ...overrides,
});

const exercise = (
  n: number,
  overrides: Partial<IContestExercise> = {},
): IContestExercise => ({
  id: `ce${n}`,
  exerciseId: `e${n}`,
  maximumScore: 100,
  scoringWeight: 1,
  position: n,
  exercise: {
    id: `e${n}`,
    title: `Exercise ${n}`,
    description: `Solve problem ${n}.`,
    difficulty: "beginner",
    timeLimit: 2000,
    memoryLimit: 256,
  },
  ...overrides,
});

const render = (id = CONTEST_ID) =>
  renderRoutes(
    [{ path: "/learn/contests/:contestId", element: <ContestDetail /> }],
    `/learn/contests/${id}`,
  );

describe("ContestDetail", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.contests.get.mockResolvedValue({ success: true, data: contest() });
    api.contests.registration.mockResolvedValue(null);
    api.progress.enrollments.mockResolvedValue({ success: true, data: [] });
  });

  it("shows the description, rules, schedule and terms", async () => {
    render();

    expect(
      await screen.findByRole("heading", { name: "Python Sprint", level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText("Registration open")).toBeInTheDocument();
    expect(
      await screen.findByRole("button", { name: "Register" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Ninety minutes of Python problems."),
    ).toBeVisible();
    expect(screen.getByText("alone").tagName).toBe("STRONG");

    const facts = screen.getByRole("region", { name: "At a glance" });
    expect(facts).toHaveTextContent("StartsJan 10, 2027");
    expect(facts).toHaveTextContent("EndsJan 12, 2027");
    expect(facts).toHaveTextContent(
      "Duration1 h 30 min each, from the start or from registering, if later",
    );
    expect(facts).toHaveTextContent("RegistrationUntil Jan 10, 2027");
    expect(facts).toHaveTextContent("EligibilityOpen to every learner");
    expect(facts).toHaveTextContent("PlacesUp to 100 participants");
    expect(facts).toHaveTextContent("Up to 5 submissions per exercise");
    expect(facts).toHaveTextContent("kept but not scored");
    expect(facts).toHaveTextContent("everyone’s once it ends");
  });

  it("counts down to the contest's next milestone, in the learner's time zone", async () => {
    const soon = (ms: number) => new Date(Date.now() + ms).toISOString();
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({
        registrationEndAt: soon((2 * 24 + 3) * 3_600_000 + 60_000),
        startAt: soon(4 * 24 * 3_600_000),
      }),
    });
    render();

    const clock = await screen.findByRole("region", {
      name: "Registration closes in",
    });
    expect(clock).toHaveTextContent("2 days 3 h");
    expect(screen.getByText(/Times are in your time zone/)).toBeInTheDocument();
  });

  it("waits for the backend once a milestone passes", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({
        status: "scheduled",
        registrationEndAt: null,
        startAt: new Date(Date.now() - 5_000).toISOString(),
      }),
    });
    render();

    const clock = await screen.findByRole("region", { name: "Starting soon" });
    expect(clock).toHaveTextContent("Checking for the latest status…");
  });

  it("shows the results section once the contest is over", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({ status: "finalized", exercises: [exercise(1)] }),
    });
    api.contests.leaderboard.mockResolvedValue({
      success: true,
      data: {
        contestId: CONTEST_ID,
        scope: "full",
        standings: { items: [], meta: { page: 1, limit: 50, total: 0 } },
        me: null,
        serverTime: new Date().toISOString(),
      },
    });
    render();

    expect(
      await screen.findByRole("heading", { name: "Results" }),
    ).toBeInTheDocument();
    expect(await screen.findByText("Final results")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Leaderboard" })).toHaveAttribute(
      "href",
      `/learn/contests/${CONTEST_ID}/leaderboard`,
    );
  });

  it("keeps the exercises hidden until the contest starts", async () => {
    render();

    expect(
      await screen.findByText("Revealed when the contest starts"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("listitem", { name: /Exercise/ })).toBeNull();
  });

  it("lists the exercises with their points once it has started", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({
        status: "active",
        exercises: [
          exercise(1),
          exercise(2, { maximumScore: 150, scoringWeight: 2 }),
        ],
      }),
    });
    render();

    const first = await screen.findByRole("listitem", { name: "Exercise 1" });
    expect(first).toHaveTextContent("100 points");
    expect(first).toHaveTextContent("beginner");
    expect(first).toHaveTextContent("2000 ms per run · 256 MB memory");
    expect(
      screen.getByRole("listitem", { name: "Exercise 2" }),
    ).toHaveTextContent("150 points × 2");
    expect(screen.getByText("Live")).toBeInTheDocument();
    expect(screen.getByText(/Some exercises are weighted/)).toBeInTheDocument();
  });

  it("shows the learner's registration and the path they must be on", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({
        learningPathId: "00000000-0000-4000-8000-0000000000p1".replace(
          "p",
          "a",
        ),
      }),
    });
    api.learning.learningPath.mockResolvedValue({
      success: true,
      data: { title: "Python Programming" },
    });
    api.contests.registration.mockResolvedValue({
      id: "p1",
      status: "registered",
      registeredAt: "2027-01-02T10:00:00Z",
      startedAt: "2027-01-10T10:00:00Z",
      deadlineAt: "2027-01-10T11:30:00Z",
      disqualificationReason: null,
      serverTime: "2027-01-02T10:00:00Z",
    });
    render();

    const panel = await screen.findByRole("region", {
      name: "Your participation",
    });
    expect(await within(panel).findByText("Registered")).toBeInTheDocument();
    const facts = screen.getByRole("region", { name: "At a glance" });
    await waitFor(() =>
      expect(facts).toHaveTextContent(
        "Learners enrolled in “Python Programming”",
      ),
    );
  });

  it("renders not found for a malformed id without asking the backend", async () => {
    render("not-a-uuid");

    expect(
      await screen.findByText(/not found|doesn.t exist/i),
    ).toBeInTheDocument();
    expect(api.contests.get).not.toHaveBeenCalled();
  });

  it("links back to the contests", async () => {
    render();
    const crumbs = await screen.findByRole("navigation", {
      name: "Breadcrumb",
    });
    expect(
      within(crumbs).getByRole("link", { name: "Contests" }),
    ).toHaveAttribute("href", "/learn/contests");
  });
});
