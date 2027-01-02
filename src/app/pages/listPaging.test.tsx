import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { Contests } from "./Contests";
import { Exercises } from "./Exercises";
import { LearningPaths } from "./LearningPaths";
import { ManageAssessmentProfiles } from "./ManageAssessmentProfiles";
import { ManageContests } from "./ManageContests";
import { ManageExecutionProfiles } from "./ManageExecutionProfiles";
import { ManageExercises } from "./ManageExercises";
import { ManagePaths } from "./ManagePaths";

const api = vi.hoisted(() => ({
  learning: {
    learningPaths: vi.fn(),
    learningPath: vi.fn(),
    exercises: vi.fn(),
    exerciseLanguages: vi.fn(),
  },
  progress: { enrollments: vi.fn() },
  contests: { list: vi.fn(), registration: vi.fn() },
  contestManagement: { list: vi.fn(), contests: {} },
  profiles: { executionProfilePage: vi.fn(), assessmentProfilePage: vi.fn() },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));

/** Holds what any of the lists reads from a row. */
const row = {
  id: "00000000-0000-4000-8000-000000000001",
  title: "Listed item",
  name: "Listed item",
  description: null,
  status: "published",
  visibility: "public",
  difficulty: "beginner",
  exerciseType: "coding",
  maxScore: 10,
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
  startAt: "2027-03-01T00:00:00Z",
  endAt: "2027-03-02T00:00:00Z",
  learningPathId: null,
  runtimeType: "browser",
  language: "python",
  languageVersion: null,
  timeLimit: 1000,
  memoryLimit: 128,
  assessmentType: "function",
  gradingStrategy: "partial",
  passingPercentage: 60,
  languages: [],
  progress: null,
  module: {
    title: "Basics",
    course: { id: "c1", title: "Course", learningPath: { title: "Path" } },
  },
};

const respond = (data: unknown[], total: number) => ({
  success: true,
  data,
  meta: { page: 1, limit: 20, total, totalPages: 5, hasNext: true },
});

const LISTS = [
  ["Contests", Contests, api.contests.list, 12, 24],
  ["Learning paths", LearningPaths, api.learning.learningPaths, 12, 24],
  ["Exercises", Exercises, api.learning.exercises, 12, 24],
  ["managed paths", ManagePaths, api.learning.learningPaths, 20, 50],
  ["managed exercises", ManageExercises, api.learning.exercises, 20, 50],
  ["managed contests", ManageContests, api.contestManagement.list, 20, 50],
  [
    "execution profiles",
    ManageExecutionProfiles,
    api.profiles.executionProfilePage,
    20,
    50,
  ],
  [
    "assessment profiles",
    ManageAssessmentProfiles,
    api.profiles.assessmentProfilePage,
    20,
    50,
  ],
] as const;

describe.each(LISTS)("paging the %s", (_name, Page, fetch, initial, larger) => {
  const render = (url: string) =>
    renderRoutes(
      [
        {
          path: "/",
          element: (
            <NotificationProvider>
              <Page />
            </NotificationProvider>
          ),
        },
      ],
      url,
    );
  const requested = (query: object) =>
    waitFor(() =>
      expect(fetch).toHaveBeenCalledWith(
        expect.objectContaining(query),
        expect.anything(),
      ),
    );

  beforeEach(() => {
    vi.clearAllMocks();
    api.learning.exerciseLanguages.mockResolvedValue({ data: [] });
    api.learning.learningPaths.mockResolvedValue(respond([], 0));
    api.progress.enrollments.mockResolvedValue([]);
    api.contests.registration.mockResolvedValue(null);
  });

  it("keeps the chosen page and size in the URL", async () => {
    fetch.mockResolvedValue(respond([row], initial * 4));
    const { router } = render("/?q=item");

    await userEvent.click(await screen.findByRole("button", { name: "2" }));
    expect(router.state.location.search).toBe("?q=item&page=2");
    await requested({ page: 2, limit: initial, search: "item" });

    await userEvent.click(
      await screen.findByRole("button", {
        name: `Items per page: ${initial}`,
      }),
    );
    await userEvent.click(
      await screen.findByRole("menuitemradio", { name: `${larger} rows` }),
    );
    expect(router.state.location.search).toBe(`?q=item&size=${larger}`);
    await requested({ page: 1, limit: larger, search: "item" });
  });

  it("ignores a size it doesn't offer and leads back from past the end", async () => {
    fetch.mockResolvedValue(respond([], 3));
    const { router } = render("/?page=9&size=7");

    await userEvent.click(
      await screen.findByRole("button", { name: "Go to the first page" }),
    );
    await requested({ page: 9, limit: initial });
    expect(router.state.location.search).toBe("");
  });
});
