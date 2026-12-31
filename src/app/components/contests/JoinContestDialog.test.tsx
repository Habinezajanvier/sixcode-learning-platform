import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { renderRoutes } from "@/test/render";
import { JoinContestDialog } from "./JoinContestDialog";

const api = vi.hoisted(() => ({
  contests: { invitation: vi.fn(), register: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const CONTEST_ID = "00000000-0000-4000-8000-0000000000c9";

const render = () =>
  renderRoutes([
    { path: "/", element: <JoinContestDialog /> },
    { path: "/learn/contests/:contestId", element: <p>Contest page</p> },
  ]);

const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(
    screen.getByRole("button", { name: "Join with an invite code" }),
  );
  return screen.findByRole("dialog", { name: "Join a private contest" });
};

describe("JoinContestDialog", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.contests.invitation.mockResolvedValue({
      success: true,
      data: {
        id: CONTEST_ID,
        title: "Invite-only Team Trial",
        description: "A private trial.",
        startAt: "2027-01-10T10:00:00Z",
        endAt: "2027-01-10T12:00:00Z",
        registrationStartAt: null,
        registrationEndAt: null,
        durationMinutes: null,
        status: "published",
        learningPathId: null,
      },
    });
    api.contests.register.mockResolvedValue({ success: true, data: {} });
  });

  it("asks for a code before looking it up", async () => {
    const user = userEvent.setup();
    render();
    await open(user);

    await user.click(screen.getByRole("button", { name: "Find contest" }));

    expect(
      await screen.findByText("Enter the invite code you were given."),
    ).toBeInTheDocument();
    expect(api.contests.invitation).not.toHaveBeenCalled();
  });

  it("says when no contest has the code", async () => {
    api.contests.invitation.mockRejectedValue({
      code: "NOT_FOUND",
      statusCode: 404,
      message: "Invitation not found",
    });
    const user = userEvent.setup();
    render();
    await open(user);

    await user.type(screen.getByLabelText(/Invite code/), "WRONG");
    await user.click(screen.getByRole("button", { name: "Find contest" }));

    expect(
      await screen.findByText(/No open contest has this code/),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Invite code/)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
  });

  it("finds the contest, registers with the code and opens it", async () => {
    const user = userEvent.setup();
    const { router } = render();
    await open(user);

    await user.type(screen.getByLabelText(/Invite code/), "  TEAMTRIAL ");
    await user.click(screen.getByRole("button", { name: "Find contest" }));

    expect(
      await screen.findByRole("heading", { name: "Invite-only Team Trial" }),
    ).toBeInTheDocument();
    expect(api.contests.invitation).toHaveBeenCalledWith("TEAMTRIAL", {
      silent: true,
    });

    await user.click(screen.getByRole("button", { name: "Register" }));

    expect(api.contests.register).toHaveBeenCalledWith(
      CONTEST_ID,
      "TEAMTRIAL",
      { silent: true },
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/learn/contests/${CONTEST_ID}`,
      ),
    );
  });
});
