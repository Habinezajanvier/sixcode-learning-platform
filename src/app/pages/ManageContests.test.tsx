import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireContentAccess } from "@/app/components/manage/RequireContentAccess";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { ManageContest } from "./ManageContest";
import { ManageContests } from "./ManageContests";

const api = vi.hoisted(() => {
  const contestExercises = {
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
  };
  return {
    learning: { learningPaths: vi.fn(), exercises: vi.fn(), exercise: vi.fn() },
    contestManagement: {
      contests: { create: vi.fn(), update: vi.fn(), remove: vi.fn() },
      contestExercises,
      exercises: vi.fn(() => contestExercises),
      list: vi.fn(),
      get: vi.fn(),
      publish: vi.fn(),
      unpublish: vi.fn(),
      cancel: vi.fn(),
      rotateInviteCode: vi.fn(),
      participants: vi.fn(),
      events: vi.fn(),
    },
  };
});
vi.mock("@/app/lib/api", () => ({ default: api }));
vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({ user: { id: "u1", permissions: ["academy"] } }),
}));

const ID = "00000000-0000-4000-8000-0000000000c9";
const PATH = "00000000-0000-4000-8000-0000000000a1";
const EX = "00000000-0000-4000-8000-0000000000e1";
const ok = <T,>(data: T) => ({ success: true, data });
const stamp = {
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
};

const contest = (over: Partial<IManagedContest> = {}): IManagedContest => ({
  id: ID,
  ...stamp,
  title: "Spring cup",
  description: null,
  instructions: null,
  startAt: "2027-03-04T09:00:00Z",
  endAt: "2027-03-04T12:00:00Z",
  registrationStartAt: null,
  registrationEndAt: null,
  durationMinutes: 90,
  status: "draft",
  visibility: "public",
  maxParticipants: null,
  submissionLimit: 5,
  lateSubmissionPolicy: "reject",
  leaderboardVisibility: "after_end",
  learningPathId: null,
  inviteCode: null,
  scoringStrategy: "best_submission",
  exercises: [],
  ...over,
});

const contestExercise: IManagedContestExercise = {
  id: "ce1",
  createdAt: stamp.createdAt,
  exerciseId: EX,
  maximumScore: 100,
  scoringWeight: 1,
  position: 0,
  exercise: {
    id: EX,
    title: "Sum two numbers",
    status: "draft",
    visibility: "contest_only",
    assessmentProfileId: null,
  },
};

const render = (url: string) =>
  renderRoutes(
    [
      {
        path: "/learn/manage",
        element: (
          <NotificationProvider>
            <RequireContentAccess />
          </NotificationProvider>
        ),
        children: [
          { path: "contests", element: <ManageContests /> },
          { path: "contests/new", element: <ManageContest /> },
          { path: "contests/:contestId", element: <ManageContest /> },
        ],
      },
    ],
    url,
  );

const openTab = async (name: string) =>
  userEvent.click(
    await screen.findByRole("tab", { name: new RegExp(`^${name}`) }),
  );

beforeEach(() => {
  vi.clearAllMocks();
  const m = api.contestManagement;
  m.list.mockResolvedValue({
    success: true,
    data: [contest()],
    meta: { page: 1, limit: 20, total: 1, totalPages: 1, hasNext: false },
  });
  m.get.mockResolvedValue(ok(contest()));
  m.contests.create.mockResolvedValue(ok(contest()));
  m.contests.update.mockResolvedValue(ok(contest()));
  m.contestExercises.create.mockResolvedValue(ok({}));
  m.contestExercises.update.mockResolvedValue(ok({}));
  m.publish.mockResolvedValue(ok(contest({ status: "published" })));
  m.unpublish.mockResolvedValue(ok(contest()));
  m.cancel.mockResolvedValue(ok(contest({ status: "cancelled" })));
  m.rotateInviteCode.mockResolvedValue(ok({ inviteCode: "NEWCODE" }));
  m.participants.mockResolvedValue({
    success: true,
    data: [],
    meta: { page: 1, limit: 20, total: 0, totalPages: 0, hasNext: false },
  });
  m.events.mockResolvedValue({
    success: true,
    data: [],
    meta: { page: 1, limit: 20, total: 0, totalPages: 0, hasNext: false },
  });
  // The eligibility picker must walk every page, not stop at the first.
  api.learning.learningPaths.mockImplementation(
    async ({ page }: { page: number }) => ({
      success: true,
      data:
        page === 1
          ? [
              {
                id: "00000000-0000-4000-8000-0000000000a0",
                title: "Algorithms",
              },
            ]
          : [{ id: PATH, title: "Python Programming" }],
      meta: { page, limit: 100, total: 2, totalPages: 2, hasNext: page === 1 },
    }),
  );
  api.learning.exercise.mockResolvedValue(ok({ id: EX, languages: [] }));
  api.learning.exercises.mockImplementation(
    async ({ page }: { page: number }) => ({
      success: true,
      data:
        page === 1
          ? [
              {
                id: "00000000-0000-4000-8000-0000000000e0",
                title: "Warm up",
                status: "published",
              },
            ]
          : [{ id: EX, title: "Sum two numbers", status: "published" }],
      meta: { page, limit: 20, total: 2, totalPages: 2, hasNext: page === 1 },
    }),
  );
});

describe("contest management", () => {
  it("lists contests, drafts included, filtering on the backend", async () => {
    render("/learn/manage/contests");

    expect(
      (await screen.findAllByRole("link", { name: "Spring cup" }))[0],
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Manage" }),
    ).toBeInTheDocument();
    await userEvent.selectOptions(screen.getByLabelText("Status"), "draft");
    await waitFor(() =>
      expect(api.contestManagement.list).toHaveBeenLastCalledWith(
        expect.objectContaining({ status: "draft", page: 1 }),
        expect.anything(),
      ),
    );
  });

  it("creates a draft contest after checking its schedule", async () => {
    const { router } = render("/learn/manage/contests/new");

    await userEvent.type(await screen.findByLabelText(/^Title/), "Spring cup");
    expect(
      screen.queryByRole("navigation", { name: "Manage" }),
    ).not.toBeInTheDocument();
    await userEvent.type(screen.getByLabelText(/^Starts/), "2027-03-04T09:00");
    await userEvent.type(screen.getByLabelText(/^Ends/), "2027-03-04T08:00");
    await userEvent.click(
      screen.getByRole("button", { name: "Create contest" }),
    );
    expect(
      await screen.findByText("It must end after it starts."),
    ).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText(/^Ends/));
    await userEvent.type(screen.getByLabelText(/^Ends/), "2027-03-04T12:00");
    await userEvent.selectOptions(screen.getByLabelText("Eligibility"), PATH);
    await userEvent.type(
      screen.getByLabelText(/Submissions per exercise/),
      "3",
    );
    await userEvent.selectOptions(
      screen.getByLabelText("Leaderboard"),
      "hidden",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Create contest" }),
    );

    await waitFor(() =>
      expect(api.contestManagement.contests.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Spring cup",
          startAt: new Date("2027-03-04T09:00").toISOString(),
          endAt: new Date("2027-03-04T12:00").toISOString(),
          learningPathId: PATH,
          submissionLimit: 3,
          leaderboardVisibility: "hidden",
          scoringStrategy: "best_submission",
          lateSubmissionPolicy: "accept_unscored",
        }),
      ),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/learn/manage/contests/${ID}`,
      ),
    );
  });

  it("adds an exercise with its marks and publishes the draft", async () => {
    render(`/learn/manage/contests/${ID}`);

    expect(
      await screen.findByText("Add at least one exercise before publishing."),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "Manage" }),
    ).not.toBeInTheDocument();
    await openTab("Exercises");
    await userEvent.click(screen.getByRole("button", { name: "Add exercise" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Add exercise" }),
    );
    expect(
      within(dialog).getByText("Choose the exercise to add."),
    ).toBeInTheDocument();
    await within(dialog).findByRole("option", { name: "Warm up" });
    expect(
      within(dialog).queryByRole("option", { name: "Sum two numbers" }),
    ).not.toBeInTheDocument();
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Load more exercises" }),
    );

    await waitFor(() =>
      expect(
        within(dialog).getByRole("option", { name: "Sum two numbers" }),
      ).toBeInTheDocument(),
    );
    await userEvent.selectOptions(
      within(dialog).getByLabelText("Exercise"),
      EX,
    );
    await userEvent.clear(within(dialog).getByLabelText(/^Marks/));
    await userEvent.type(within(dialog).getByLabelText(/^Marks/), "50");
    await userEvent.clear(within(dialog).getByLabelText(/^Weight/));
    await userEvent.type(within(dialog).getByLabelText(/^Weight/), "2");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Add exercise" }),
    );

    await waitFor(() =>
      expect(
        api.contestManagement.contestExercises.create,
      ).toHaveBeenCalledWith({
        exerciseId: EX,
        maximumScore: 50,
        scoringWeight: 2,
        position: 0,
      }),
    );
    expect(api.contestManagement.exercises).toHaveBeenCalledWith(ID);

    await userEvent.click(screen.getByRole("button", { name: "Publish" }));
    await waitFor(() =>
      expect(api.contestManagement.publish).toHaveBeenCalledWith(ID),
    );
  });

  it("flags an exercise that would stop publishing, and edits its marks", async () => {
    api.contestManagement.get.mockResolvedValue(
      ok(contest({ exercises: [contestExercise] })),
    );
    render(`/learn/manage/contests/${ID}`);

    expect(
      await screen.findByText('"Sum two numbers" has no assessment profile.'),
    ).toBeInTheDocument();
    expect(
      await screen.findByText('"Sum two numbers" has no language.'),
    ).toBeInTheDocument();
    await openTab("Exercises");
    expect(screen.getByText("100 marks · weight 1")).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: "Edit marks for Sum two numbers" }),
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.clear(within(dialog).getByLabelText(/^Marks/));
    await userEvent.type(within(dialog).getByLabelText(/^Marks/), "0");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Save marks" }),
    );
    expect(
      await within(dialog).findByText(
        "Enter marks above 0, with at most 2 decimals.",
      ),
    ).toBeInTheDocument();
    await userEvent.clear(within(dialog).getByLabelText(/^Marks/));
    await userEvent.type(within(dialog).getByLabelText(/^Marks/), "75.5");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Save marks" }),
    );
    await waitFor(() =>
      expect(
        api.contestManagement.contestExercises.update,
      ).toHaveBeenCalledWith("ce1", { maximumScore: 75.5, scoringWeight: 1 }),
    );
  });

  it("shows a published contest read-only, offering unpublish, a new invite code and cancel", async () => {
    api.contestManagement.get.mockResolvedValue(
      ok(
        contest({
          status: "published",
          visibility: "private",
          inviteCode: "ABC123",
          exercises: [contestExercise],
        }),
      ),
    );
    render(`/learn/manage/contests/${ID}`);

    expect(await screen.findByText("ABC123")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Title/)).toBeDisabled();
    expect(
      screen.queryByText("Save changes", { selector: "button" }),
    ).not.toBeInTheDocument();
    await openTab("Exercises");
    expect(screen.getByText("Sum two numbers")).toBeInTheDocument();
    expect(
      screen.queryByText("Add exercise", { selector: "button" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Publish", { selector: "button" }),
    ).not.toBeInTheDocument();

    expect(
      screen.getByText("Unpublish", { selector: "button" }),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByText("New invite code", { selector: "button" }),
    );
    await userEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Replace code",
      }),
    );
    await waitFor(() =>
      expect(api.contestManagement.rotateInviteCode).toHaveBeenCalledWith(ID),
    );

    await userEvent.click(
      screen.getByText("Cancel contest", { selector: "button" }),
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(
      within(dialog).getByLabelText(/Reason/),
      "Venue closed",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Cancel contest" }),
    );
    await waitFor(() =>
      expect(api.contestManagement.cancel).toHaveBeenCalledWith(
        ID,
        "Venue closed",
      ),
    );
  });

  it("switches between tabs, keeping unsaved settings", async () => {
    const { router } = render(`/learn/manage/contests/${ID}`);

    const title = await screen.findByLabelText(/^Title/);
    expect(
      within(screen.getByRole("tablist", { name: "Contest" }))
        .getAllByRole("tab")
        .map((tab) => tab.textContent?.replace(/\d+$/, "")),
    ).toEqual(["Settings", "Exercises", "Participants", "History"]);
    await userEvent.type(title, " 2027");

    await openTab("Participants");
    expect(title).not.toBeVisible();
    expect(
      await screen.findByText("Nobody registered yet"),
    ).toBeInTheDocument();
    await openTab("History");
    expect(router.state.location.search).toBe("?tab=history");
    expect(
      await screen.findByText("Nothing has happened yet"),
    ).toBeInTheDocument();

    await openTab("Settings");
    expect(screen.getByLabelText(/^Title/)).toBeVisible();
    expect(screen.getByLabelText(/^Title/)).toHaveValue("Spring cup 2027");
    expect(router.state.location.search).toBe("");
  });

  it("opens the tab in the URL, or settings when it names none", async () => {
    const { unmount } = render(`/learn/manage/contests/${ID}?tab=participants`);
    expect(
      await screen.findByRole("tab", { name: /^Participants/ }),
    ).toHaveAttribute("aria-selected", "true");
    unmount();

    render(`/learn/manage/contests/${ID}?tab=nope`);
    expect(
      await screen.findByRole("tab", { name: /^Settings/ }),
    ).toHaveAttribute("aria-selected", "true");
  });

  it("treats a malformed id as not found", async () => {
    render("/learn/manage/contests/nope");
    expect(
      await screen.findByText("This contest doesn't exist"),
    ).toBeInTheDocument();
  });
});
