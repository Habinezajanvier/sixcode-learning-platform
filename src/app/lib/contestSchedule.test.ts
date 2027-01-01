import { describe, expect, it } from "vitest";
import {
  formatTimeLeft,
  milestoneText,
  nextMilestone,
  serverOffset,
  timeNotice,
} from "./contestSchedule";

const NOW = Date.parse("2027-01-10T10:00:00Z");
const iso = (minutes: number) => new Date(NOW + minutes * 60_000).toISOString();

const contest = (overrides: Partial<IContest> = {}) =>
  ({
    status: "published",
    startAt: iso(120),
    endAt: iso(480),
    registrationEndAt: null,
    lateSubmissionPolicy: "reject",
    ...overrides,
  }) as IContest;

const registration = (
  overrides: Partial<IContestRegistration> = {},
): IContestRegistration => ({
  id: "p1",
  status: "registered",
  registeredAt: iso(-60),
  startedAt: iso(0),
  deadlineAt: iso(90),
  disqualificationReason: null,
  serverTime: iso(0),
  ...overrides,
});

describe("serverOffset", () => {
  it("measures how far the backend's clock is ahead of this device's", () => {
    expect(serverOffset(iso(1), NOW)).toBe(60_000);
    expect(serverOffset(iso(-1), NOW)).toBe(-60_000);
  });
});

describe("nextMilestone", () => {
  it("counts to registration closing, then to the start", () => {
    expect(
      nextMilestone(contest({ registrationEndAt: iso(60) }), null, NOW),
    ).toEqual({ kind: "registration-closes", at: iso(60) });
    expect(nextMilestone(contest(), null, NOW)).toEqual({
      kind: "starts",
      at: iso(120),
    });
    expect(
      nextMilestone(contest({ status: "scheduled" }), null, NOW)?.kind,
    ).toBe("starts");
  });

  it("counts to a participant's own deadline while it comes before the end", () => {
    const live = contest({ status: "active", startAt: iso(-10) });
    expect(nextMilestone(live, registration(), NOW)).toEqual({
      kind: "deadline",
      at: iso(90),
    });
    expect(
      nextMilestone(live, registration({ deadlineAt: iso(-1) }), NOW)?.kind,
    ).toBe("ends");
    expect(nextMilestone(live, null, NOW)).toEqual({
      kind: "ends",
      at: iso(480),
    });
  });

  it("goes by the backend's status, never the dates alone", () => {
    // Past its start, but the backend hasn't moved it on yet: still waiting to start.
    expect(
      nextMilestone(
        contest({ status: "scheduled", startAt: iso(-1) }),
        null,
        NOW,
      )?.kind,
    ).toBe("starts");
    for (const status of ["ended", "finalized", "cancelled"] as const) {
      expect(nextMilestone(contest({ status }), null, NOW)).toBeNull();
    }
  });
});

describe("milestoneText", () => {
  it("says what comes, then that it is happening", () => {
    expect(milestoneText("starts", false)).toBe("Starts in");
    expect(milestoneText("starts", true)).toBe("Starting soon");
    expect(milestoneText("deadline", true)).toBe("Your time is up");
  });
});

describe("formatTimeLeft", () => {
  it("shows days and hours from a day out, then a clock", () => {
    expect(formatTimeLeft((2 * 24 + 3) * 3_600_000 + 5_000)).toBe("2 days 3 h");
    expect(formatTimeLeft(24 * 3_600_000)).toBe("1 day");
    expect(formatTimeLeft(3_909_000)).toBe("1:05:09");
    expect(formatTimeLeft(247_000)).toBe("4:07");
  });
});

describe("timeNotice", () => {
  const live = contest({ status: "active" });

  it("says nothing while the participant's time runs", () => {
    expect(timeNotice(live, registration(), NOW)).toBeNull();
    expect(timeNotice(live, null, NOW)).toBeNull();
  });

  it("tells a participant their time is up, with the contest's late policy", () => {
    const over = registration({ deadlineAt: iso(-1) });
    expect(timeNotice(live, over, NOW)).toEqual({
      title: "Your time is up",
      description: "New submissions won't be accepted.",
    });
    expect(
      timeNotice(
        contest({ status: "active", lateSubmissionPolicy: "accept_unscored" }),
        over,
        NOW,
      )?.description,
    ).toBe("You can still submit, but late submissions won't score.");
  });

  it("says the contest is over once the backend says so", () => {
    expect(timeNotice(contest({ status: "ended" }), null, NOW)?.title).toBe(
      "The contest has ended",
    );
    expect(timeNotice(contest({ status: "finalized" }), null, NOW)?.title).toBe(
      "The contest is over",
    );
  });
});
