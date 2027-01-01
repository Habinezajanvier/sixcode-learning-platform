import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  leaderboardSocketUrl,
  parseLeaderboardUpdate,
  subscribeLeaderboard,
} from "./leaderboardSocket";

type Listener = (...args: unknown[]) => void;

const fake = vi.hoisted(() => {
  const listeners = new Map<string, Listener>();
  const socket = {
    connected: true,
    on: (event: string, listener: Listener) => listeners.set(event, listener),
    emit: vi.fn(),
    emitWithAck: vi.fn(),
    timeout: () => socket,
    disconnect: vi.fn(),
    io: { on: vi.fn() },
  };
  return { socket, listeners, io: vi.fn(() => socket) };
});
vi.mock("socket.io-client", () => ({ io: fake.io }));

const CONTEST = "00000000-0000-4000-8000-0000000000c1";
const view = (overrides: Record<string, unknown> = {}) => ({
  contestId: CONTEST,
  scope: "full",
  standings: { items: [], meta: { page: 1, limit: 50, total: 0 } },
  me: null,
  serverTime: "2027-01-01T10:00:00Z",
  ...overrides,
});

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("parseLeaderboardUpdate", () => {
  it("accepts this contest's leaderboard", () => {
    expect(parseLeaderboardUpdate(view(), CONTEST)).toEqual(view());
    expect(
      parseLeaderboardUpdate(view({ scope: "own", standings: null }), CONTEST),
    ).not.toBeNull();
  });

  it("drops anything else", () => {
    expect(parseLeaderboardUpdate(view(), "another")).toBeNull();
    expect(
      parseLeaderboardUpdate(view({ scope: "admin" }), CONTEST),
    ).toBeNull();
    expect(
      parseLeaderboardUpdate(view({ standings: { items: "x" } }), CONTEST),
    ).toBeNull();
    expect(parseLeaderboardUpdate(view({ serverTime: 1 }), CONTEST)).toBeNull();
    expect(parseLeaderboardUpdate("update", CONTEST)).toBeNull();
  });
});

describe("leaderboardSocketUrl", () => {
  it("joins the namespace at the API's origin, not its REST prefix", () => {
    expect(leaderboardSocketUrl("https://api.example.com/api/v1")).toBe(
      "https://api.example.com/leaderboard",
    );
  });
});

describe("subscribeLeaderboard", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    fake.listeners.clear();
  });

  async function connect(ack: unknown) {
    const handlers = { onUpdate: vi.fn(), onStatus: vi.fn() };
    fake.socket.emitWithAck.mockResolvedValue(ack);
    const unsubscribe = subscribeLeaderboard(CONTEST, handlers);
    await settle();
    fake.listeners.get("connect")?.();
    await settle();
    return { handlers, unsubscribe };
  }

  it("joins the contest on connecting and goes live with its standings", async () => {
    const { handlers } = await connect({ success: true, data: view() });

    expect(fake.socket.emitWithAck).toHaveBeenCalledWith("leaderboard:join", {
      contestId: CONTEST,
    });
    expect(handlers.onUpdate).toHaveBeenCalledWith(view());
    expect(handlers.onStatus).toHaveBeenLastCalledWith("live");
  });

  it("passes on this contest's updates only", async () => {
    const { handlers } = await connect({ success: true, data: view() });
    const update = fake.listeners.get("leaderboard:update")!;

    update(view({ serverTime: "2027-01-01T10:01:00Z" }));
    update(view({ contestId: "another" }));

    expect(handlers.onUpdate).toHaveBeenCalledTimes(2);
    expect(handlers.onUpdate).toHaveBeenLastCalledWith(
      view({ serverTime: "2027-01-01T10:01:00Z" }),
    );
  });

  it("falls back to polling when the backend refuses the join", async () => {
    const { handlers } = await connect({
      success: false,
      error: { statusCode: 403, message: "Forbidden" },
    });

    expect(handlers.onStatus).toHaveBeenLastCalledWith("offline");
    expect(fake.socket.disconnect).toHaveBeenCalled();
  });

  it("says when updates stop, and leaves on unsubscribing", async () => {
    const { handlers, unsubscribe } = await connect({
      success: true,
      data: view(),
    });
    fake.listeners.get("disconnect")?.();
    expect(handlers.onStatus).toHaveBeenLastCalledWith("offline");

    unsubscribe();
    expect(fake.socket.emit).toHaveBeenCalledWith("leaderboard:leave", {
      contestId: CONTEST,
    });
    expect(fake.socket.disconnect).toHaveBeenCalled();
  });
});
