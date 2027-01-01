import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { queryKeys } from "@/app/lib/queryKeys";
import { useContestClock, useContestRefresh } from "./contestClock.hooks";

const api = vi.hoisted(() => ({
  contests: { get: vi.fn(), registration: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

const ID = "00000000-0000-4000-8000-0000000000c1";
const at = (ms: number) => new Date(Date.now() + ms).toISOString();

const contest = (overrides: Partial<IContestDetail> = {}): IContestDetail =>
  ({
    id: ID,
    status: "scheduled",
    startAt: at(10_000),
    endAt: at(3_600_000),
    registrationEndAt: null,
    lateSubmissionPolicy: "reject",
    ...overrides,
  }) as IContestDetail;

function setup(data: IContestDetail) {
  api.contests.get.mockResolvedValue({ success: true, data });
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  client.setQueryData(queryKeys.contests.detail(ID), { success: true, data });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
}

/** Lets pending promises (query fetches) settle under fake timers. */
const flush = () => act(async () => {});

describe("useContestRefresh", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: false });
    vi.clearAllMocks();
    api.contests.registration.mockResolvedValue(null);
  });
  afterEach(() => vi.useRealTimers());

  it("asks the backend again just after a milestone, then until the status moves", async () => {
    const data = contest();
    const wrapper = setup(data);
    renderHook(() => useContestRefresh(data), { wrapper });
    await flush();
    const before = api.contests.get.mock.calls.length;

    await act(() => vi.advanceTimersByTimeAsync(12_000));
    expect(api.contests.get.mock.calls.length).toBe(before);

    await act(() => vi.advanceTimersByTimeAsync(2_000));
    expect(api.contests.get.mock.calls.length).toBe(before + 1);

    // Still "scheduled" by the backend: it keeps asking every 15 seconds.
    await act(() => vi.advanceTimersByTimeAsync(15_000));
    expect(api.contests.get.mock.calls.length).toBe(before + 2);
  });

  it("waits quietly for a far-off milestone", async () => {
    const data = contest({ startAt: at(24 * 3_600_000) });
    const wrapper = setup(data);
    renderHook(() => useContestRefresh(data), { wrapper });
    await flush();
    const before = api.contests.get.mock.calls.length;

    await act(() => vi.advanceTimersByTimeAsync(30 * 60_000));
    expect(api.contests.get.mock.calls.length).toBe(before);
  });
});

describe("useContestClock", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("counts against the backend's clock from the registration", async () => {
    const data = contest({
      status: "active",
      startAt: at(-60_000),
      endAt: at(5 * 3_600_000),
    });
    // The backend is an hour ahead of this device.
    api.contests.registration.mockResolvedValue({
      id: "p1",
      status: "registered",
      registeredAt: at(-60_000),
      startedAt: at(-60_000),
      deadlineAt: at(90 * 60_000),
      disqualificationReason: null,
      serverTime: at(60 * 60_000),
    });
    const wrapper = setup(data);
    const { result } = renderHook(() => useContestClock(data), { wrapper });

    await vi.waitFor(() => expect(result.current.synced).toBe(true));
    expect(result.current.milestone?.kind).toBe("deadline");
    expect(result.current.left).toBeGreaterThan(29 * 60_000);
    expect(result.current.left).toBeLessThanOrEqual(30 * 60_000 + 1000);
  });
});
