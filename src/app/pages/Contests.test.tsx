import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { Contests } from "./Contests";

const api = vi.hoisted(() => ({
  contests: { list: vi.fn(), registration: vi.fn() },
  learning: { learningPath: vi.fn() },
  progress: { enrollments: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const uuid = (n: number) =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const PATH_ID = uuid(90);

const contest = (n: number, overrides: Partial<IContest> = {}): IContest => ({
  id: uuid(n),
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
  title: `Contest ${n}`,
  description: "Solve three puzzles.",
  instructions: null,
  startAt: "2027-01-10T10:00:00Z",
  endAt: "2027-01-10T13:00:00Z",
  registrationStartAt: null,
  registrationEndAt: null,
  durationMinutes: null,
  status: "published",
  visibility: "public",
  maxParticipants: null,
  submissionLimit: null,
  lateSubmissionPolicy: "reject",
  leaderboardVisibility: "live",
  learningPathId: null,
  ...overrides,
});

const page = (data: IContest[], meta: Partial<PaginationMeta> = {}) =>
  Promise.resolve({
    success: true,
    data,
    meta: { page: 1, limit: 12, total: data.length, totalPages: 1, ...meta },
  });

const render = () => renderRoutes([{ path: "/", element: <Contests /> }]);
const card = (name: string) => screen.findByRole("article", { name });
const lastQuery = () => api.contests.list.mock.lastCall?.[0] as ContestQuery;

describe("Contests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.contests.list.mockImplementation(() =>
      page([
        contest(1, {
          durationMinutes: 90,
          maxParticipants: 50,
          learningPathId: PATH_ID,
        }),
        contest(2, {
          status: "active",
          visibility: "private",
          registrationStartAt: "2027-01-01T10:00:00Z",
          registrationEndAt: "2027-01-09T10:00:00Z",
        }),
      ]),
    );
    api.contests.registration.mockImplementation(async (id: string) =>
      id === uuid(2)
        ? {
            id: "p1",
            status: "registered",
            registeredAt: "2027-01-02T10:00:00Z",
            startedAt: "2027-01-10T10:00:00Z",
            deadlineAt: "2027-01-10T13:00:00Z",
            disqualificationReason: null,
            serverTime: "2027-01-02T10:00:00Z",
          }
        : null,
    );
    api.progress.enrollments.mockResolvedValue({ success: true, data: [] });
    api.learning.learningPath.mockResolvedValue({
      success: true,
      data: { id: PATH_ID, title: "Python Basics" },
    });
  });

  it("shows each contest's schedule, status, registration and eligibility", async () => {
    render();

    const first = await card("Contest 1");
    expect(
      within(first).getByRole("link", { name: "Contest 1" }),
    ).toHaveAttribute("href", `/learn/contests/${uuid(1)}`);
    expect(within(first).getByText("Registration open")).toBeInTheDocument();
    expect(
      await within(first).findByText("Not registered"),
    ).toBeInTheDocument();
    expect(first).toHaveTextContent("Solve three puzzles.");
    expect(first).toHaveTextContent("StartsJan 10, 2027");
    expect(first).toHaveTextContent(
      "Duration1 h 30 min each, from the start or from registering, if later",
    );
    expect(first).toHaveTextContent("RegistrationUntil Jan 10, 2027");
    expect(first).toHaveTextContent("Up to 50 participants");
    await waitFor(() =>
      expect(first).toHaveTextContent("Learners enrolled in “Python Basics”"),
    );

    const second = await card("Contest 2");
    expect(within(second).getByText("Live")).toBeInTheDocument();
    expect(await within(second).findByText("Registered")).toBeInTheDocument();
    expect(within(second).getByText("Invite only")).toBeInTheDocument();
    expect(second).toHaveTextContent("Duration3 h, start to end");
    expect(second).toHaveTextContent("RegistrationJan 1, 2027");
    expect(second).toHaveTextContent("Open to every learner");
  });

  it("tells an enrolled learner they're eligible", async () => {
    api.progress.enrollments.mockResolvedValue({
      success: true,
      data: [
        {
          id: "e1",
          learningPathId: PATH_ID,
          status: "active",
          learningPath: { id: PATH_ID, title: "Python Basics" },
        },
      ],
    });
    render();

    const first = await card("Contest 1");
    await waitFor(() =>
      expect(first).toHaveTextContent(
        "You’re eligible: enrolled in “Python Basics”",
      ),
    );
  });

  it("searches and filters by status through the backend", async () => {
    const user = userEvent.setup();
    render();
    await card("Contest 1");

    await user.selectOptions(screen.getByLabelText("Status"), "Live");
    await waitFor(() =>
      expect(lastQuery()).toMatchObject({ status: "active" }),
    );

    await user.type(screen.getByLabelText("Search contests"), "spring");
    await waitFor(() =>
      expect(lastQuery()).toMatchObject({
        status: "active",
        search: "spring",
        page: 1,
      }),
    );
  });

  it("pages through the backend's results", async () => {
    api.contests.list.mockImplementation((query: ContestQuery) =>
      page([contest(query.page === 2 ? 3 : 1)], {
        page: query.page,
        total: 13,
        totalPages: 2,
      }),
    );
    const user = userEvent.setup();
    render();
    await card("Contest 1");

    await user.click(screen.getByRole("button", { name: "Next page" }));

    expect(await card("Contest 3")).toBeInTheDocument();
    expect(lastQuery()).toMatchObject({ page: 2, limit: 12 });
  });

  it("offers to clear filters when nothing matches", async () => {
    api.contests.list.mockImplementation((query: ContestQuery) =>
      page(query.status ? [] : [contest(1)]),
    );
    const user = userEvent.setup();
    render();
    await card("Contest 1");

    await user.selectOptions(screen.getByLabelText("Status"), "Cancelled");
    expect(await screen.findByText("No contests match")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(await card("Contest 1")).toBeInTheDocument();
  });

  it("says when there are no contests, and offers a retry on failure", async () => {
    api.contests.list.mockImplementationOnce(() => page([]));
    const { unmount } = render();
    expect(await screen.findByText("No contests yet")).toBeInTheDocument();
    unmount();

    api.contests.list.mockRejectedValue(new Error("down"));
    render();
    expect(
      await screen.findByRole("button", { name: /try again|retry/i }),
    ).toBeInTheDocument();
  });
});
