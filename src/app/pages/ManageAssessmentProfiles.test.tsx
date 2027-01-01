import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireContentAccess } from "@/app/components/manage/RequireContentAccess";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { ManageAssessmentProfile } from "./ManageAssessmentProfile";
import { ManageAssessmentProfiles } from "./ManageAssessmentProfiles";

const api = vi.hoisted(() => {
  const tests = { create: vi.fn(), update: vi.fn(), remove: vi.fn() };
  return {
    profiles: {
      tests,
      testCaseWriter: vi.fn(() => tests),
      testCases: vi.fn(),
      reorderTestCases: vi.fn(),
      assessment: { create: vi.fn(), update: vi.fn(), remove: vi.fn() },
      assessmentProfilePage: vi.fn(),
      assessmentProfile: vi.fn(),
      assessmentVersions: vi.fn(),
    },
  };
});
vi.mock("@/app/lib/api", () => ({ default: api }));
vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({ user: { id: "u1", permissions: ["academy"] } }),
}));

const ID = "00000000-0000-4000-8000-0000000000c1";
const ok = <T,>(data: T) => ({ success: true, data });

const profile: IAssessmentProfile = {
  id: ID,
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
  name: "Stdout match",
  assessmentType: "output_match",
  gradingStrategy: "partial",
  passingPercentage: 60,
  weightedTestCases: true,
  scorePrecision: 1,
  roundingMode: "down",
  stopOnFirstFailure: false,
  feedbackVisibility: "summary",
  requiresManualReview: false,
  comparison: { mode: "trimmed", caseSensitive: false },
  maxTestCases: 50,
};

const testCase = (
  id: string,
  title: string,
  over: Partial<IManagedTestCase> = {},
): IManagedTestCase => ({
  id,
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
  assessmentProfileId: ID,
  title,
  description: null,
  testType: "output",
  input: "1 2",
  expectedOutput: "3",
  invocation: null,
  expectedResult: null,
  comparison: null,
  isHidden: false,
  isEnabled: true,
  weight: 1,
  position: 0,
  timeLimit: null,
  memoryLimit: null,
  ...over,
});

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
          {
            path: "assessment-profiles",
            element: <ManageAssessmentProfiles />,
          },
          {
            path: "assessment-profiles/:profileId",
            element: <ManageAssessmentProfile />,
          },
        ],
      },
    ],
    url,
  );

beforeEach(() => {
  vi.clearAllMocks();
  api.profiles.assessmentProfilePage.mockResolvedValue({
    success: true,
    data: [profile],
    meta: { page: 1, limit: 20, total: 1, totalPages: 1, hasNext: false },
  });
  api.profiles.assessmentProfile.mockResolvedValue(ok(profile));
  api.profiles.assessmentVersions.mockResolvedValue({
    data: [
      {
        id: "v2",
        version: 2,
        checksum: "b",
        createdAt: "2027-01-02T00:00:00Z",
      },
      {
        id: "v1",
        version: 1,
        checksum: "a",
        createdAt: "2027-01-01T00:00:00Z",
      },
    ],
  });
  api.profiles.testCases.mockResolvedValue([
    testCase("t1", "Adds small numbers"),
    testCase("t2", "Huge numbers", {
      isHidden: true,
      input: "HIDDEN-INPUT",
      expectedOutput: "HIDDEN-ANSWER",
      position: 1,
    }),
  ]);
  api.profiles.tests.create.mockResolvedValue(ok({}));
  api.profiles.tests.update.mockResolvedValue(ok({}));
  api.profiles.reorderTestCases.mockResolvedValue(undefined);
  api.profiles.assessment.create.mockResolvedValue(ok(profile));
  api.profiles.assessment.update.mockResolvedValue(ok(profile));
});

describe("assessment profiles", () => {
  it("lists profiles and filters by type on the backend", async () => {
    render("/learn/manage/assessment-profiles");

    expect(
      (await screen.findAllByRole("link", { name: "Stdout match" }))[0],
    ).toBeInTheDocument();
    expect(screen.getAllByText("60%")[0]).toBeInTheDocument();

    await userEvent.selectOptions(
      screen.getByLabelText("Assessment type"),
      "function",
    );
    await waitFor(() =>
      expect(api.profiles.assessmentProfilePage).toHaveBeenLastCalledWith(
        expect.objectContaining({ assessmentType: "function", page: 1 }),
        expect.anything(),
      ),
    );
  });

  it("creates a profile, explaining the backend's rules first", async () => {
    render("/learn/manage/assessment-profiles");
    await userEvent.click(
      await screen.findByRole("button", { name: "New profile" }),
    );
    const dialog = await screen.findByRole("dialog");
    const get = (label: RegExp | string) =>
      within(dialog).getByLabelText(label);

    await userEvent.type(get(/^Name/), "Functions");
    await userEvent.selectOptions(get("Assessment type"), "function");
    await userEvent.selectOptions(get("Grading"), "manual");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Create profile" }),
    );
    expect(
      await within(dialog).findByText(
        "Function assessments compare values structurally.",
      ),
    ).toBeInTheDocument();
    expect(get("Compare output as")).toHaveAttribute("aria-invalid", "true");
    expect(
      within(dialog).getByText("Manual grading needs a reviewer."),
    ).toBeInTheDocument();
    expect(api.profiles.assessment.create).not.toHaveBeenCalled();

    await userEvent.selectOptions(get("Compare output as"), "structural");
    await userEvent.type(get(/Numeric tolerance/), "0.01");
    await userEvent.click(get(/Requires manual review/));
    await userEvent.clear(get(/Passing mark/));
    await userEvent.type(get(/Passing mark/), "75");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Create profile" }),
    );

    await waitFor(() =>
      expect(api.profiles.assessment.create).toHaveBeenCalledWith({
        name: "Functions",
        assessmentType: "function",
        gradingStrategy: "manual",
        passingPercentage: 75,
        weightedTestCases: false,
        scorePrecision: 2,
        roundingMode: "half_up",
        stopOnFirstFailure: false,
        feedbackVisibility: "summary",
        requiresManualReview: true,
        comparison: {
          mode: "structural",
          caseSensitive: true,
          numericTolerance: 0.01,
        },
        maxTestCases: 100,
      }),
    );
  });

  it("shows a profile's rules and versions, and saves an edit", async () => {
    render(`/learn/manage/assessment-profiles/${ID}`);

    expect(
      await screen.findByRole("heading", { name: "Stdout match" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText("Text, ignoring surrounding whitespace, ignoring case"),
    ).toBeInTheDocument();
    expect(screen.getByText("1 decimal, rounded down")).toBeInTheDocument();
    expect(
      await screen.findByRole("list", { name: "Versions" }),
    ).toHaveTextContent("Version 2");
    expect(
      screen.getByRole("link", {
        name: "Assessment profiles",
        current: "page",
      }),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(
      within(dialog).getByLabelText(/Stop on first failure/),
    );
    await userEvent.selectOptions(
      within(dialog).getByLabelText("Learners see"),
      "detailed",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Save changes" }),
    );

    await waitFor(() =>
      expect(api.profiles.assessment.update).toHaveBeenCalledWith(
        ID,
        expect.objectContaining({
          stopOnFirstFailure: true,
          feedbackVisibility: "detailed",
          weightedTestCases: true,
          scorePrecision: 1,
          roundingMode: "down",
          comparison: { mode: "trimmed", caseSensitive: false },
        }),
      ),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("lists test cases without showing their data, hidden ones marked", async () => {
    render(`/learn/manage/assessment-profiles/${ID}`);

    const list = await screen.findByRole("list", { name: "Test cases" });
    const hidden = within(list).getByRole("listitem", { name: "Huge numbers" });
    expect(within(hidden).getByText("Hidden")).toBeInTheDocument();
    expect(
      screen.getByText(/2 enabled of at most 50 · 1 hidden/),
    ).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/HIDDEN-(INPUT|ANSWER)/);
    expect(api.profiles.testCaseWriter).toHaveBeenCalledWith(ID);

    await userEvent.click(
      within(list).getByRole("button", { name: "Move Huge numbers up" }),
    );
    await waitFor(() =>
      expect(api.profiles.reorderTestCases).toHaveBeenCalledWith(ID, [
        "t2",
        "t1",
      ]),
    );

    await userEvent.click(
      within(hidden).getByRole("button", { name: "Disable" }),
    );
    await waitFor(() =>
      expect(api.profiles.tests.update).toHaveBeenCalledWith("t2", {
        isEnabled: false,
      }),
    );
  });

  it("adds a hidden test case at the end of the order", async () => {
    render(`/learn/manage/assessment-profiles/${ID}`);

    await userEvent.click(
      await screen.findByRole("button", { name: "Add test case" }),
    );
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText(/^Title/), "Negatives");
    await userEvent.type(within(dialog).getByLabelText(/^Input/), "-1 -2");
    await userEvent.type(
      within(dialog).getByLabelText(/^Expected output/),
      "-3",
    );
    await userEvent.click(within(dialog).getByLabelText(/^Hidden/));
    await userEvent.clear(within(dialog).getByLabelText(/^Weight/));
    await userEvent.type(within(dialog).getByLabelText(/^Weight/), "2.5");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Add test" }),
    );

    await waitFor(() =>
      expect(api.profiles.tests.create).toHaveBeenCalledWith({
        title: "Negatives",
        description: null,
        testType: "output",
        input: "-1 -2",
        expectedOutput: "-3",
        invocation: null,
        expectedResult: null,
        comparison: null,
        isHidden: true,
        isEnabled: true,
        weight: 2.5,
        timeLimit: null,
        memoryLimit: null,
        position: 2,
      }),
    );
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("opens a hidden test's data only in its editor", async () => {
    render(`/learn/manage/assessment-profiles/${ID}`);

    await userEvent.click(
      await screen.findByRole("button", { name: "Edit Huge numbers" }),
    );
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByLabelText(/^Expected output/)).toHaveValue(
      "HIDDEN-ANSWER",
    );
    expect(within(dialog).getByLabelText(/^Hidden/)).toBeChecked();
  });

  it("treats a malformed id as not found", async () => {
    render("/learn/manage/assessment-profiles/nope");
    expect(
      await screen.findByText("This assessment profile doesn't exist"),
    ).toBeInTheDocument();
  });
});
