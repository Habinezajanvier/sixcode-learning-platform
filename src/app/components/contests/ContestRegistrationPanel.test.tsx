import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ContestDetail } from "@/app/pages/ContestDetail";
import { renderRoutes } from "@/test/render";

const api = vi.hoisted(() => ({
  contests: {
    get: vi.fn(),
    registration: vi.fn(),
    register: vi.fn(),
    withdraw: vi.fn(),
  },
  learning: { learningPath: vi.fn() },
  progress: { enrollments: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const CONTEST_ID = "00000000-0000-4000-8000-0000000000c1";
const PATH_ID = "00000000-0000-4000-8000-0000000000a1";

const contest = (overrides: Partial<IContestDetail> = {}): IContestDetail => ({
  id: CONTEST_ID,
  createdAt: "2026-12-01T10:00:00Z",
  updatedAt: "2026-12-01T10:00:00Z",
  title: "Python Sprint",
  description: null,
  instructions: null,
  startAt: "2027-01-10T10:00:00Z",
  endAt: "2027-01-12T10:00:00Z",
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

const registration = (
  overrides: Partial<IContestRegistration> = {},
): IContestRegistration => ({
  id: "p1",
  status: "registered",
  registeredAt: "2027-01-02T10:00:00Z",
  startedAt: "2027-01-10T10:00:00Z",
  deadlineAt: "2027-01-12T10:00:00Z",
  disqualificationReason: null,
  serverTime: "2027-01-02T10:00:00Z",
  ...overrides,
});

const appError = (statusCode: number, message: string) => ({
  code: "ERR",
  statusCode,
  message,
});

const render = (data = contest()) => {
  api.contests.get.mockResolvedValue({ success: true, data });
  return renderRoutes(
    [{ path: "/learn/contests/:contestId", element: <ContestDetail /> }],
    `/learn/contests/${CONTEST_ID}`,
  );
};
const panel = () => screen.findByRole("region", { name: "Your participation" });

describe("contest registration", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.contests.registration.mockResolvedValue(null);
    api.progress.enrollments.mockResolvedValue({ success: true, data: [] });
    api.learning.learningPath.mockResolvedValue({
      success: true,
      data: { title: "Python Programming" },
    });
  });

  it("registers through the backend and shows the learner's time", async () => {
    api.contests.register.mockImplementation(async () => {
      // The backend reports the new registration from now on.
      api.contests.registration.mockResolvedValue(registration());
      return { success: true, data: registration() };
    });
    const user = userEvent.setup();
    render();

    await user.click(
      within(await panel()).getByRole("button", { name: "Register" }),
    );

    expect(api.contests.register).toHaveBeenCalledWith(CONTEST_ID, undefined, {
      silent: true,
    });
    const region = await panel();
    expect(await within(region).findByText("Registered")).toBeInTheDocument();
    expect(region).toHaveTextContent(
      "You're registered. Your time runs from Jan 10, 2027",
    );
    expect(
      within(region).queryByRole("button", { name: "Register" }),
    ).toBeNull();
  });

  it("shows the backend's reason for refusing, with the way to become eligible", async () => {
    api.contests.register.mockRejectedValue(
      appError(
        403,
        "This contest is only open to learners enrolled in its learning path",
      ),
    );
    const user = userEvent.setup();
    render(contest({ learningPathId: PATH_ID }));

    await user.click(
      within(await panel()).getByRole("button", { name: "Register" }),
    );

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Registration didn't go through");
    expect(alert).toHaveTextContent("only open to learners enrolled");
    expect(
      within(alert).getByRole("link", { name: "Open the learning path" }),
    ).toHaveAttribute("href", `/learn/paths/${PATH_ID}`);
  });

  it("shows a full contest as the backend words it", async () => {
    api.contests.register.mockRejectedValue(
      appError(409, "This contest is full"),
    );
    const user = userEvent.setup();
    render();

    await user.click(
      within(await panel()).getByRole("button", { name: "Register" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "This contest is full",
    );
  });

  it("withdraws after confirming", async () => {
    api.contests.registration.mockResolvedValue(registration());
    api.contests.withdraw.mockResolvedValue(undefined);
    const user = userEvent.setup();
    render();

    await user.click(
      within(await panel()).getByRole("button", { name: "Withdraw" }),
    );
    const dialog = await screen.findByRole("alertdialog");
    await user.click(within(dialog).getByRole("button", { name: "Withdraw" }));

    await waitFor(() =>
      expect(api.contests.withdraw).toHaveBeenCalledWith(CONTEST_ID),
    );
  });

  it("offers registering again after withdrawing", async () => {
    api.contests.registration.mockResolvedValue(
      registration({ status: "withdrawn" }),
    );
    render();

    const region = await panel();
    expect(region).toHaveTextContent("You withdrew earlier");
    expect(
      within(region).getByRole("button", { name: "Register again" }),
    ).toBeInTheDocument();
  });

  it("doesn't offer withdrawing once the learner has submitted", async () => {
    api.contests.registration.mockResolvedValue(
      registration({ status: "active" }),
    );
    render(contest({ status: "active" }));

    const region = await panel();
    expect(await within(region).findByText("Taking part")).toBeInTheDocument();
    expect(region).toHaveTextContent("You're taking part.");
    expect(within(region).queryByRole("button")).toBeNull();
  });

  it("explains a disqualification with the backend's reason", async () => {
    api.contests.registration.mockResolvedValue(
      registration({
        status: "disqualified",
        disqualificationReason: "Shared solutions",
      }),
    );
    render(contest({ status: "active" }));

    const region = await panel();
    expect(region).toHaveTextContent(
      "You were disqualified from this contest: Shared solutions",
    );
    expect(within(region).queryByRole("button")).toBeNull();
  });

  it("offers no registration once it has closed or ended", async () => {
    const { unmount } = render(contest({ status: "scheduled" }));
    expect(await panel()).toHaveTextContent("Registration has closed.");
    expect(screen.queryByRole("button", { name: "Register" })).toBeNull();
    unmount();

    render(contest({ status: "cancelled" }));
    expect(await panel()).toHaveTextContent("This contest was cancelled.");
  });
});
