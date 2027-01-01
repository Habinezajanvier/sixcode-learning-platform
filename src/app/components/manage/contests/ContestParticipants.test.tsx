import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderWithRouter } from "@/test/render";
import { ContestHistory } from "./ContestHistory";
import { ContestParticipants } from "./ContestParticipants";

const api = vi.hoisted(() => ({
  contestManagement: {
    participants: vi.fn(),
    disqualify: vi.fn(),
    reinstate: vi.fn(),
    events: vi.fn(),
  },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const ID = "00000000-0000-4000-8000-0000000000c9";
const page = <T,>(data: T[], total = data.length) => ({
  success: true,
  data,
  meta: { page: 1, limit: 20, total, totalPages: 1, hasNext: false },
});

const participant = (
  over: Partial<IContestParticipant>,
): IContestParticipant => ({
  id: "p1",
  displayName: "Ada Lovelace",
  status: "active",
  registeredAt: "2027-03-01T10:00:00Z",
  startedAt: "2027-03-04T09:00:00Z",
  deadlineAt: "2027-03-04T10:30:00Z",
  finalScore: null,
  finalRank: null,
  disqualifiedAt: null,
  disqualificationReason: null,
  ...over,
});

const contest = (status: ContestStatus) =>
  ({ id: ID, status }) as IManagedContest;

const renderParticipants = (status: ContestStatus) =>
  renderWithRouter(
    <NotificationProvider>
      <ContestParticipants contest={contest(status)} />
    </NotificationProvider>,
  );

beforeEach(() => {
  vi.clearAllMocks();
  const m = api.contestManagement;
  m.participants.mockResolvedValue(
    page([
      participant({}),
      participant({
        id: "p2",
        displayName: null,
        status: "disqualified",
        disqualificationReason: "Shared answers",
      }),
    ]),
  );
  m.disqualify.mockResolvedValue({ success: true, data: {} });
  m.reinstate.mockResolvedValue({ success: true, data: {} });
});

describe("contest participants", () => {
  it("lists participants without their learner reference, filtering by status on the backend", async () => {
    renderParticipants("active");
    expect((await screen.findAllByText("Ada Lovelace")).length).toBeGreaterThan(
      0,
    );
    expect(screen.getAllByText("Unnamed learner").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Shared answers").length).toBeGreaterThan(0);

    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "Participant status" }),
      "disqualified",
    );
    await waitFor(() =>
      expect(api.contestManagement.participants).toHaveBeenLastCalledWith(
        ID,
        { page: 1, limit: 20, status: "disqualified" },
        expect.anything(),
      ),
    );
  });

  it("disqualifies only with a reason", async () => {
    renderParticipants("active");
    await userEvent.click(
      (await screen.findAllByRole("button", { name: "Disqualify" }))[0],
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Disqualify" }),
    );
    expect(within(dialog).getByLabelText(/Reason/)).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(api.contestManagement.disqualify).not.toHaveBeenCalled();

    await userEvent.type(
      within(dialog).getByLabelText(/Reason/),
      "Copied code",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Disqualify" }),
    );
    await waitFor(() =>
      expect(api.contestManagement.disqualify).toHaveBeenCalledWith(
        ID,
        "p1",
        "Copied code",
      ),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("reinstates after confirming", async () => {
    renderParticipants("ended");
    await userEvent.click(
      (await screen.findAllByRole("button", { name: "Reinstate" }))[0],
    );
    const dialog = await screen.findByRole("alertdialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Reinstate" }),
    );
    await waitFor(() =>
      expect(api.contestManagement.reinstate).toHaveBeenCalledWith(ID, "p2"),
    );
  });

  it("offers no actions once results are final", async () => {
    renderParticipants("finalized");
    await screen.findAllByText("Ada Lovelace");
    expect(
      screen.queryByText("Disqualify", { selector: "button" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText("Reinstate", { selector: "button" }),
    ).not.toBeInTheDocument();
  });
});

describe("contest history", () => {
  it("words each event without naming anyone", async () => {
    api.contestManagement.events.mockResolvedValue(
      page([
        {
          id: "e2",
          createdAt: "2027-03-04T09:00:00Z",
          eventType: "status_changed",
          eventData: { from: "scheduled", to: "active" },
        },
        {
          id: "e1",
          createdAt: "2027-03-04T09:30:00Z",
          eventType: "participant_disqualified",
          eventData: {
            participantId: "p1",
            disqualifiedBy: "u9",
            reason: "Copied code",
          },
        },
      ]),
    );
    renderWithRouter(<ContestHistory contestId={ID} />);
    const list = await screen.findByRole("list", { name: "Contest history" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(2);
    expect(within(list).getByText(/^Moved from .+ to .+$/)).toBeInTheDocument();
    expect(
      within(list).getByText("A participant was disqualified: Copied code"),
    ).toBeInTheDocument();
    expect(list).not.toHaveTextContent("u9");
    expect(list).not.toHaveTextContent("p1");
  });

  it("says when nothing has happened", async () => {
    api.contestManagement.events.mockResolvedValue(page([]));
    renderWithRouter(<ContestHistory contestId={ID} />);
    expect(
      await screen.findByText("Nothing has happened yet"),
    ).toBeInTheDocument();
  });
});
