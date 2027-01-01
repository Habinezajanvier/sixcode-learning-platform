import { describe, expect, it } from "vitest";
import {
  participationOutcome,
  rankText,
  resultsStage,
  scoreText,
} from "./contestResults";

const registration = (
  status: ContestParticipantStatus,
): IContestRegistration => ({
  id: "p1",
  status,
  registeredAt: "2027-01-01T09:00:00Z",
  startedAt: "2027-01-01T09:00:00Z",
  deadlineAt: "2027-01-01T11:00:00Z",
  disqualificationReason: null,
  serverTime: "2027-01-01T12:00:00Z",
});

const me = (overrides: Partial<IContestStanding> = {}): IContestStanding => ({
  rank: 2,
  participantId: "p1",
  name: null,
  avatarSeed: null,
  avatarUrl: null,
  totalScore: 150,
  lastImprovedAt: null,
  exercisesCompleted: 1,
  totalSubmissions: 3,
  exercises: [],
  ...overrides,
});

describe("resultsStage", () => {
  it("reads final and provisional results from the backend's status", () => {
    expect(resultsStage({ status: "finalized" })).toBe("final");
    expect(resultsStage({ status: "ended" })).toBe("provisional");
    for (const status of ["active", "published", "cancelled"] as const) {
      expect(resultsStage({ status })).toBeNull();
    }
  });
});

describe("participationOutcome", () => {
  it("tells how the learner took part", () => {
    expect(participationOutcome(null, null)).toBe("absent");
    expect(participationOutcome(registration("withdrawn"), null)).toBe(
      "absent",
    );
    expect(participationOutcome(registration("disqualified"), me())).toBe(
      "disqualified",
    );
    expect(
      participationOutcome(registration("active"), me({ disqualified: true })),
    ).toBe("disqualified");
    expect(participationOutcome(registration("registered"), null)).toBe(
      "unscored",
    );
    expect(participationOutcome(registration("active"), me())).toBe("scored");
  });

  it("counts a scored zero as a result", () => {
    expect(
      participationOutcome(
        registration("active"),
        me({ totalScore: 0, rank: 4 }),
      ),
    ).toBe("scored");
  });
});

describe("rankText and scoreText", () => {
  it("word ranks and scores as the backend gives them", () => {
    expect(rankText(3, 40)).toBe("#3 of 40");
    expect(rankText(3)).toBe("#3");
    expect(rankText(null, 40)).toBe("Unranked");
    expect(scoreText(80, 100)).toBe("80 of 100 points");
  });
});
