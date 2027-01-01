import { act, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { ContestLeaderboard } from "./ContestLeaderboard";

const api = vi.hoisted(() => ({
  contests: { get: vi.fn(), leaderboard: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

type Handlers = {
  onUpdate: (view: IContestLeaderboard) => void;
  onStatus: (status: string) => void;
};
const socket = vi.hoisted(() => ({
  handlers: null as Handlers | null,
  subscribe: vi.fn(),
}));
vi.mock("@/app/lib/api/leaderboardSocket", () => ({
  subscribeLeaderboard: (_id: string, handlers: Handlers) => {
    socket.handlers = handlers;
    socket.subscribe(_id);
    return () => {};
  },
}));

const CONTEST_ID = "00000000-0000-4000-8000-0000000000c1";

const exercise = (n: number, title: string): IContestExercise => ({
  id: `ce${n}`,
  exerciseId: `e${n}`,
  maximumScore: 100,
  scoringWeight: 1,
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

const contest = (overrides: Partial<IContestDetail> = {}): IContestDetail => ({
  id: CONTEST_ID,
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
  title: "New Year Code Rush",
  description: null,
  instructions: null,
  startAt: "2027-01-01T09:00:00Z",
  endAt: "2027-01-01T15:00:00Z",
  registrationStartAt: null,
  registrationEndAt: null,
  durationMinutes: null,
  status: "active",
  visibility: "public",
  maxParticipants: null,
  submissionLimit: null,
  lateSubmissionPolicy: "reject",
  leaderboardVisibility: "live",
  learningPathId: null,
  exercises: [exercise(1, "Count the vowels"), exercise(2, "Running total")],
  ...overrides,
});

const standing = (
  id: string,
  name: string,
  rank: number,
  totalScore: number,
): IContestStanding => ({
  rank,
  participantId: id,
  name,
  avatarSeed: null,
  avatarUrl: null,
  totalScore,
  lastImprovedAt: "2027-01-01T09:30:00Z",
  exercisesCompleted: 1,
  totalSubmissions: 3,
  exercises: [
    {
      contestExerciseId: "ce1",
      score: 100,
      attempts: 1,
      achievedAt: "2027-01-01T09:30:00Z",
    },
  ],
});

const ada = standing("p-ada", "Ada L.", 1, 300);
const me = standing("p-me", "Sam K.", 2, 150);

const board = (
  items: IContestStanding[],
  overrides: Partial<IContestLeaderboard> = {},
): IContestLeaderboard => ({
  contestId: CONTEST_ID,
  scope: "full",
  standings: {
    items,
    meta: {
      page: 1,
      limit: 50,
      total: items.length,
      totalPages: 1,
      hasNext: false,
    } as PaginationMeta,
  },
  me,
  serverTime: "2027-01-01T10:00:00Z",
  ...overrides,
});

const render = (id = CONTEST_ID) =>
  renderRoutes(
    [
      {
        path: "/learn/contests/:contestId/leaderboard",
        element: <ContestLeaderboard />,
      },
    ],
    `/learn/contests/${id}/leaderboard`,
  );

/** Ranks in the grid, top to bottom (DataTable also renders a card list). */
const rows = () =>
  within(screen.getByRole("table"))
    .getAllByText(/^#\d+$/)
    .map((cell) => cell.textContent);

describe("ContestLeaderboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    socket.handlers = null;
    api.contests.get.mockResolvedValue({ success: true, data: contest() });
    api.contests.leaderboard.mockResolvedValue({
      success: true,
      data: board([ada, me]),
    });
  });

  it("lists the standings in the backend's order, with each exercise's best", async () => {
    render();

    expect((await screen.findAllByText("Ada L."))[0]).toBeInTheDocument();
    expect(rows()).toEqual(["#1", "#2"]);
    expect(screen.getAllByText("300")[0]).toBeInTheDocument();
    expect(screen.getAllByText("A. Count the vowels")[0]).toBeInTheDocument();
    expect(screen.getAllByText("You")[0]).toBeInTheDocument();
    expect(api.contests.leaderboard).toHaveBeenCalledWith(
      CONTEST_ID,
      { page: 1, limit: 50 },
      expect.anything(),
    );

    const mine = screen.getByRole("region", { name: "Your standing" });
    expect(mine).toHaveTextContent("#2");
    expect(mine).toHaveTextContent("150");
    expect(mine).toHaveTextContent("1 of 2");
  });

  it("applies live updates as the backend pushes them", async () => {
    render();
    await screen.findAllByText("Ada L.");
    expect(socket.subscribe).toHaveBeenCalledWith(CONTEST_ID);

    act(() => {
      socket.handlers!.onStatus("live");
      socket.handlers!.onUpdate(
        board(
          [
            { ...me, rank: 1, totalScore: 400 },
            { ...ada, rank: 2 },
          ],
          {
            me: { ...me, rank: 1, totalScore: 400 },
          },
        ),
      );
    });

    expect(await screen.findByText("Live updates")).toBeInTheDocument();
    expect(rows()).toEqual(["#1", "#2"]);
    expect(
      screen.getByRole("region", { name: "Your standing" }),
    ).toHaveTextContent("#1");
    expect(screen.getAllByText("400")[0]).toBeInTheDocument();
    expect(api.contests.leaderboard).toHaveBeenCalledTimes(1);
  });

  it("says it refreshes on a timer when live updates stop", async () => {
    render();
    await screen.findAllByText("Ada L.");

    act(() => socket.handlers!.onStatus("offline"));

    expect(
      await screen.findByText("Refreshing every 30 seconds"),
    ).toBeInTheDocument();
  });

  it("shows only the learner's standing until the backend publishes the rest", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({ leaderboardVisibility: "after_end" }),
    });
    api.contests.leaderboard.mockResolvedValue({
      success: true,
      data: board([], { scope: "own", standings: null }),
    });
    render();

    expect(
      await screen.findByText("Standings not published yet"),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/published when the contest ends/),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Your standing" }),
    ).toBeInTheDocument();
  });

  it("says when nobody has scored yet", async () => {
    api.contests.leaderboard.mockResolvedValue({
      success: true,
      data: board([], { me: null }),
    });
    render();

    expect(await screen.findByText("No scores yet")).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Your standing" })).toBeNull();
  });

  it("shows final standings without following live updates", async () => {
    api.contests.get.mockResolvedValue({
      success: true,
      data: contest({ status: "finalized" }),
    });
    render();

    await screen.findAllByText("Ada L.");
    expect(socket.subscribe).not.toHaveBeenCalled();
    expect(screen.queryByText("Live updates")).toBeNull();
    expect(screen.queryByText(/Refreshing every/)).toBeNull();
    expect(screen.getByText("Final results")).toBeInTheDocument();
  });

  it("renders not found for a malformed id without asking the backend", async () => {
    render("not-a-uuid");

    expect(
      await screen.findByText("This contest doesn't exist"),
    ).toBeInTheDocument();
    expect(api.contests.get).not.toHaveBeenCalled();
  });
});
