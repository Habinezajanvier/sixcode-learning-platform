import { screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "@/test/render";
import { ContestResults } from "./ContestResults";

const api = vi.hoisted(() => ({
  contests: { registration: vi.fn(), leaderboard: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));
vi.mock("@/app/lib/api/leaderboardSocket", () => ({
  subscribeLeaderboard: () => () => {},
}));

const CONTEST_ID = "00000000-0000-4000-8000-0000000000c1";

const exercise = (n: number, title: string): IContestExercise => ({
  id: `ce${n}`,
  exerciseId: `e${n}`,
  maximumScore: 100,
  scoringWeight: n === 2 ? 2 : 1,
  position: n,
  exercise: {
    id: `e${n}`,
    title,
    description: null,
    difficulty: "beginner",
    timeLimit: null,
    memoryLimit: null,
  },
});

const contest = (overrides: Partial<IContestDetail> = {}): IContestDetail =>
  ({
    id: CONTEST_ID,
    title: "Autumn Algorithms Cup",
    status: "finalized",
    leaderboardVisibility: "live",
    exercises: [exercise(1, "First occurrence"), exercise(2, "Running total")],
    ...overrides,
  }) as IContestDetail;

const standing = (
  id: string,
  name: string | null,
  rank: number | null,
  totalScore: number,
): IContestStanding => ({
  rank,
  participantId: id,
  name,
  avatarSeed: null,
  avatarUrl: null,
  totalScore,
  lastImprovedAt: "2026-11-20T10:30:00Z",
  exercisesCompleted: 1,
  totalSubmissions: 3,
  exercises: [
    {
      contestExerciseId: "ce1",
      score: 100,
      attempts: 1,
      achievedAt: "2026-11-20T10:30:00Z",
    },
  ],
});

const me = standing("p-me", "Sam K.", 3, 100);

const registration = (
  status: ContestParticipantStatus = "active",
  disqualificationReason: string | null = null,
) => ({
  id: "p-me",
  status,
  registeredAt: "2026-11-20T09:00:00Z",
  startedAt: "2026-11-20T10:00:00Z",
  deadlineAt: "2026-11-20T13:00:00Z",
  disqualificationReason,
  serverTime: new Date().toISOString(),
});

const leaderboard = (overrides: Partial<IContestLeaderboard> = {}) => ({
  success: true,
  data: {
    contestId: CONTEST_ID,
    scope: "full",
    standings: {
      items: [
        standing("p-ada", "Ada L.", 1, 250),
        standing("p-grace", "Grace H.", 2, 220),
        me,
        standing("p-linus", "Linus T.", 4, 150),
      ],
      meta: { page: 1, limit: 50, total: 5, totalPages: 1, hasNext: false },
    },
    me,
    serverTime: new Date().toISOString(),
    ...overrides,
  },
});

const render = (
  data: IContestDetail = contest(),
  stage: "final" | "provisional" = "final",
) => renderWithRouter(<ContestResults contest={data} stage={stage} />);

describe("ContestResults", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.contests.registration.mockResolvedValue(registration());
    api.contests.leaderboard.mockResolvedValue(leaderboard());
  });

  it("shows the learner's final rank, points and exercise scores", async () => {
    render();

    expect(await screen.findByText("Final results")).toBeInTheDocument();
    const mine = screen.getByRole("region", { name: "Your result" });
    expect(mine).toHaveTextContent("Final rank");
    expect(mine).toHaveTextContent("#3 of 5");
    expect(mine).toHaveTextContent("100");
    expect(mine).toHaveTextContent("1 of 2");

    expect(screen.getAllByText("100 of 100 points")[0]).toBeInTheDocument();
    expect(screen.getAllByText("Not attempted")[0]).toBeInTheDocument();
    expect(screen.getAllByText("100 points × 2")[0]).toBeInTheDocument();
    expect(
      screen.getAllByRole("link", { name: "First occurrence" })[0],
    ).toHaveAttribute("href", `/learn/contests/${CONTEST_ID}/exercises/ce1`);
  });

  it("lists the top of the backend's standings, in its order", async () => {
    render();

    const top = await screen.findByRole("region", {
      name: "Top of the leaderboard",
    });
    const rows = within(top).getAllByRole("listitem");
    expect(rows.map((row) => row.textContent)).toEqual([
      "#1Ada L.250 points",
      "#2Grace H.220 points",
      "#3Sam K.100 points",
    ]);
    expect(
      within(top).getByRole("link", { name: "Full leaderboard" }),
    ).toHaveAttribute("href", `/learn/contests/${CONTEST_ID}/leaderboard`);
  });

  it("marks results provisional until the contest is finalized", async () => {
    render(contest({ status: "ended" }), "provisional");

    expect(await screen.findByText("Provisional results")).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Your result" }),
    ).toHaveTextContent("Provisional rank");
  });

  it("keeps to the learner's own result when the standings aren't published", async () => {
    api.contests.leaderboard.mockResolvedValue(
      leaderboard({ scope: "own", standings: null }),
    );
    render(contest({ leaderboardVisibility: "hidden" }));

    expect(
      await screen.findByText(/standings aren't published/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Your result" }),
    ).toHaveTextContent("#3");
    expect(screen.queryByRole("link", { name: "Full leaderboard" })).toBeNull();
    expect(screen.queryByText("Ada L.")).toBeNull();
  });

  it("tells a disqualified learner why", async () => {
    api.contests.registration.mockResolvedValue(
      registration("disqualified", "Shared solutions during the contest."),
    );
    render();

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("You were disqualified");
    expect(alert).toHaveTextContent("Shared solutions during the contest.");
    expect(screen.queryByRole("region", { name: "Your result" })).toBeNull();
  });

  it("says when the learner took part without a scored submission", async () => {
    api.contests.registration.mockResolvedValue(registration("registered"));
    api.contests.leaderboard.mockResolvedValue(leaderboard({ me: null }));
    render();

    expect(
      await screen.findByText(/none of your submissions were scored/),
    ).toBeInTheDocument();
  });

  it("says when the learner didn't take part", async () => {
    api.contests.registration.mockResolvedValue(null);
    api.contests.leaderboard.mockResolvedValue(leaderboard({ me: null }));
    render();

    expect(
      await screen.findByText("You didn't take part in this contest."),
    ).toBeInTheDocument();
    expect(screen.getByText("Ada L.")).toBeInTheDocument();
  });

  it("offers a retry when the results can't be loaded", async () => {
    api.contests.leaderboard.mockRejectedValue({
      code: "SERVER_ERROR",
      statusCode: 500,
      message: "Boom",
    });
    render();

    expect(
      await screen.findByRole("button", { name: /try again/i }),
    ).toBeInTheDocument();
  });
});
