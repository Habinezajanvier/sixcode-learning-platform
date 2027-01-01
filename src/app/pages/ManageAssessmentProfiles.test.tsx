import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireContentAccess } from "@/app/components/manage/RequireContentAccess";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { ManageAssessmentProfile } from "./ManageAssessmentProfile";
import { ManageAssessmentProfiles } from "./ManageAssessmentProfiles";

const api = vi.hoisted(() => ({
  profiles: {
    assessment: { create: vi.fn(), update: vi.fn(), remove: vi.fn() },
    assessmentProfilePage: vi.fn(),
    assessmentProfile: vi.fn(),
    assessmentVersions: vi.fn(),
  },
}));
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

  it("treats a malformed id as not found", async () => {
    render("/learn/manage/assessment-profiles/nope");
    expect(
      await screen.findByText("This assessment profile doesn't exist"),
    ).toBeInTheDocument();
  });
});
