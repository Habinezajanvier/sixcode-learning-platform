import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireContentAccess } from "@/app/components/manage/RequireContentAccess";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { ManageExercise } from "./ManageExercise";

const api = vi.hoisted(() => {
  const writer = () => ({ create: vi.fn(), update: vi.fn(), remove: vi.fn() });
  const languages = writer();
  const files = writer();
  return {
    learning: {
      course: vi.fn(),
      module: vi.fn(),
      moduleLessons: vi.fn(),
      exercise: vi.fn(),
      exercises: vi.fn(),
    },
    content: {
      exercises: writer(),
      languages,
      files,
      exerciseLanguages: vi.fn(() => languages),
      exerciseFiles: vi.fn(() => files),
    },
    profiles: {
      executionProfiles: vi.fn(),
      assessmentProfiles: vi.fn(),
      assessmentVersions: vi.fn(),
      assessmentProfile: vi.fn(),
      exerciseAssessment: vi.fn(),
    },
  };
});
vi.mock("@/app/lib/api", () => ({ default: api }));
vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({ user: { id: "u1", permissions: ["academy"] } }),
}));
vi.mock("@/app/components/ui/code-editor", () => ({
  CodeEditor: (props: {
    value?: string;
    onChange?: (code: string) => void;
    "aria-label"?: string;
  }) => (
    <textarea
      aria-label={props["aria-label"]}
      value={props.value}
      onChange={(event) => props.onChange?.(event.target.value)}
    />
  ),
}));

const MODULE = "00000000-0000-4000-8000-0000000000d1";
const COURSE = "00000000-0000-4000-8000-0000000000b1";
const EXERCISE = "00000000-0000-4000-8000-0000000000f1";
const ASSESSMENT = "00000000-0000-4000-8000-0000000000c1";
const stamp = {
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
};
const ok = <T,>(data: T) => ({ success: true, data });

const python: IExecutionProfileOption & { runCommand: string } = {
  id: "p-py",
  name: "Python 3.12",
  runtimeType: "container",
  language: "python",
  languageVersion: "3.12",
  executionMode: "batch",
  entryPoint: "main.py",
  provider: "judge0",
  timeLimit: 2000,
  memoryLimit: 256,
  // Sent by the backend; must never reach the screen.
  runCommand: "python3 /secret/run.py",
} as IExecutionProfileOption & { runCommand: string };

const language: IExerciseLanguage = {
  id: "l-py",
  ...stamp,
  exerciseId: EXERCISE,
  executionProfileId: "p-py",
  isDefault: true,
  position: 0,
  executionProfile: python,
};

const exercise = (over: Partial<IManagedExercise> = {}): IManagedExercise => ({
  id: EXERCISE,
  ...stamp,
  moduleId: MODULE,
  lessonId: null,
  title: "Sum two numbers",
  description: null,
  instructions: "Add them.",
  inputDescription: null,
  outputDescription: null,
  samples: [],
  difficulty: "beginner",
  exerciseType: "coding",
  maxScore: 10,
  timeLimit: null,
  memoryLimit: null,
  position: 0,
  status: "draft",
  visibility: "public",
  languages: [],
  files: [],
  assessmentProfileId: null,
  ...over,
});

const fullProfile: IAssessmentProfile = {
  id: ASSESSMENT,
  ...stamp,
  name: "Stdout match",
  assessmentType: "output_match",
  gradingStrategy: "partial",
  passingPercentage: 60,
  weightedTestCases: false,
  scorePrecision: 2,
  roundingMode: "half_up",
  stopOnFirstFailure: false,
  feedbackVisibility: "summary",
  requiresManualReview: false,
  comparison: { mode: "trimmed", caseSensitive: true },
  maxTestCases: 100,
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
          { path: "exercises/new", element: <ManageExercise /> },
          { path: "exercises/:exerciseId", element: <ManageExercise /> },
        ],
      },
    ],
    url,
  );

beforeEach(() => {
  vi.clearAllMocks();
  api.learning.module.mockResolvedValue(
    ok({
      id: MODULE,
      ...stamp,
      courseId: COURSE,
      title: "Basics",
      position: 0,
    }),
  );
  api.learning.course.mockResolvedValue(
    ok({ id: COURSE, ...stamp, title: "Foundations", modules: [] }),
  );
  api.learning.moduleLessons.mockResolvedValue([]);
  api.learning.exercises.mockResolvedValue({
    success: true,
    data: [],
    meta: {},
  });
  api.learning.exercise.mockResolvedValue(ok(exercise()));
  api.profiles.executionProfiles.mockResolvedValue([python]);
  api.profiles.assessmentProfiles.mockResolvedValue([
    {
      id: ASSESSMENT,
      name: "Stdout match",
      assessmentType: "output_match",
      gradingStrategy: "partial",
      feedbackVisibility: "summary",
      passingPercentage: 60,
    },
  ]);
  api.profiles.assessmentProfile.mockResolvedValue(ok(fullProfile));
  api.profiles.exerciseAssessment.mockResolvedValue(
    ok({
      assessmentProfile: { id: ASSESSMENT, name: "Stdout match" },
      overrides: { feedbackVisibility: "detailed", timeout: 9000 },
      settings: {
        ...fullProfile,
        feedbackVisibility: "detailed",
        maxScore: 10,
      },
    }),
  );
  api.profiles.assessmentVersions.mockResolvedValue({
    data: [{ id: "v3", version: 3, checksum: "x", createdAt: stamp.createdAt }],
  });
  for (const w of [
    api.content.exercises,
    api.content.languages,
    api.content.files,
  ]) {
    w.create.mockResolvedValue(ok({}));
    w.update.mockResolvedValue(ok({}));
    w.remove.mockResolvedValue(undefined);
  }
});

describe("exercise management", () => {
  it("creates an exercise in its module, then opens its editor", async () => {
    api.content.exercises.create.mockResolvedValue(ok(exercise()));
    const { router } = render(`/learn/manage/exercises/new?module=${MODULE}`);

    await userEvent.type(await screen.findByLabelText(/Title/), "Sum");
    await userEvent.clear(screen.getByLabelText(/Maximum marks/));
    await userEvent.type(screen.getByLabelText(/Maximum marks/), "0");
    await userEvent.click(
      screen.getByRole("button", { name: "Create exercise" }),
    );
    expect(
      await screen.findByText("Enter marks above 0, with at most 2 decimals."),
    ).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText(/Maximum marks/));
    await userEvent.type(screen.getByLabelText(/Maximum marks/), "20");
    await userEvent.click(screen.getByRole("button", { name: "Add sample" }));
    await userEvent.type(screen.getByLabelText("Input"), "1 2");
    await userEvent.type(screen.getByLabelText("Output"), "3");
    await userEvent.click(
      screen.getByRole("button", { name: "Create exercise" }),
    );

    await waitFor(() =>
      expect(api.content.exercises.create).toHaveBeenCalledWith(
        expect.objectContaining({
          moduleId: MODULE,
          position: 0,
          title: "Sum",
          maxScore: 20,
          status: "draft",
          timeLimit: null,
          samples: [{ input: "1 2", output: "3" }],
        }),
      ),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/learn/manage/exercises/${EXERCISE}`,
      ),
    );
  });

  it("warns what's missing and adds a language from the execution profiles", async () => {
    render(`/learn/manage/exercises/${EXERCISE}`);

    expect(
      await screen.findByText(
        "Add a language, so learners can open the exercise.",
      ),
    ).toBeInTheDocument();
    await userEvent.click(screen.getByRole("tab", { name: "Languages" }));
    await userEvent.selectOptions(
      await screen.findByLabelText("Add a language"),
      "p-py",
    );
    await userEvent.click(screen.getByRole("button", { name: "Add language" }));

    await waitFor(() =>
      expect(api.content.languages.create).toHaveBeenCalledWith({
        executionProfileId: "p-py",
        position: 0,
      }),
    );
    expect(api.content.exerciseLanguages).toHaveBeenCalledWith(EXERCISE);
  });

  it("shows a language's limits but never its commands", async () => {
    api.learning.exercise.mockResolvedValue(
      ok(exercise({ languages: [language] })),
    );
    render(`/learn/manage/exercises/${EXERCISE}`);

    await userEvent.click(
      await screen.findByRole("tab", { name: "Languages" }),
    );
    const list = await screen.findByRole("list", { name: "Languages" });
    expect(
      await within(list).findByText(/2000 ms · 256 MB/),
    ).toBeInTheDocument();
    expect(within(list).getByText("Default")).toBeInTheDocument();
    expect(screen.queryByText(/secret/)).not.toBeInTheDocument();
  });

  it("adds a starter file, refusing a path already taken", async () => {
    api.learning.exercise.mockResolvedValue(
      ok(
        exercise({
          languages: [language],
          files: [
            {
              id: "f1",
              ...stamp,
              exerciseId: EXERCISE,
              exerciseLanguageId: null,
              filePath: "main.py",
              content: "",
              language: null,
              isEntryPoint: true,
              isReadOnly: false,
              isRequired: true,
            },
          ],
        }),
      ),
    );
    render(`/learn/manage/exercises/${EXERCISE}`);

    await userEvent.click(
      await screen.findByRole("tab", { name: "Starter files" }),
    );
    expect(await screen.findByText("Entry point")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Add file" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.type(within(dialog).getByLabelText(/Path/), "./main.py");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Add file" }),
    );
    expect(
      await within(dialog).findByText("A file with this path already exists."),
    ).toBeInTheDocument();

    await userEvent.clear(within(dialog).getByLabelText(/Path/));
    await userEvent.type(within(dialog).getByLabelText(/Path/), "util.py");
    await userEvent.selectOptions(
      within(dialog).getByLabelText("Used by"),
      "l-py",
    );
    await userEvent.type(
      within(dialog).getByLabelText("Starter content"),
      "def add(): pass",
    );
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Add file" }),
    );

    await waitFor(() =>
      expect(api.content.files.create).toHaveBeenCalledWith({
        filePath: "util.py",
        exerciseLanguageId: "l-py",
        content: "def add(): pass",
        isEntryPoint: false,
        isReadOnly: false,
        isRequired: false,
      }),
    );
  });

  it("chooses the assessment profile and shows its latest version", async () => {
    render(`/learn/manage/exercises/${EXERCISE}`);

    await userEvent.click(await screen.findByRole("tab", { name: "Grading" }));
    await userEvent.selectOptions(
      await screen.findByLabelText("Assessment profile"),
      ASSESSMENT,
    );
    expect(await screen.findByText(/Version 3, recorded/)).toBeInTheDocument();
    expect(screen.getByText(/passes at 60%/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Save grading" }));

    await waitFor(() =>
      expect(api.content.exercises.update).toHaveBeenCalledWith(EXERCISE, {
        assessmentProfileId: ASSESSMENT,
        assessmentOverrides: {},
      }),
    );
  });

  it("overrides the profile's rules for the exercise, showing those in effect", async () => {
    api.learning.exercise.mockResolvedValue(
      ok(exercise({ assessmentProfileId: ASSESSMENT })),
    );
    render(`/learn/manage/exercises/${EXERCISE}`);

    await userEvent.click(await screen.findByRole("tab", { name: "Grading" }));
    const inEffect = (
      await screen.findByRole("heading", { name: "Grading rules in effect" })
    ).closest("section")!;
    expect(
      within(inEffect).getByText("Each visible test's details"),
    ).toBeInTheDocument();
    expect(within(inEffect).getByText("10")).toBeInTheDocument();

    const passing = screen.getByLabelText(/Passing mark/);
    expect(passing).toHaveValue("");
    expect(screen.getByLabelText("Learners see")).toHaveValue("detailed");
    await userEvent.type(passing, "80");
    await userEvent.selectOptions(screen.getByLabelText("Learners see"), "");
    await userEvent.selectOptions(
      screen.getByRole("combobox", { name: "Grading" }),
      "manual",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Save overrides" }),
    );
    expect(
      await screen.findByText("Manual grading needs a reviewer."),
    ).toBeInTheDocument();

    await userEvent.selectOptions(
      screen.getByLabelText("Manual review"),
      "true",
    );
    await userEvent.click(
      screen.getByRole("button", { name: "Save overrides" }),
    );

    await waitFor(() =>
      expect(api.content.exercises.update).toHaveBeenCalledWith(EXERCISE, {
        assessmentOverrides: {
          gradingStrategy: "manual",
          passingPercentage: 80,
          requiresManualReview: true,
          timeout: 9000,
        },
      }),
    );
  });

  it("saves details without touching the status the header changes", async () => {
    api.learning.exercise.mockResolvedValue(
      ok(exercise({ status: "published" })),
    );
    render(`/learn/manage/exercises/${EXERCISE}`);

    const title = await screen.findByLabelText(/Title/);
    expect(screen.queryByLabelText("Status")).not.toBeInTheDocument();
    await userEvent.type(title, "!");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() =>
      expect(api.content.exercises.update).toHaveBeenCalledWith(
        EXERCISE,
        expect.objectContaining({
          title: "Sum two numbers!",
          status: "published",
        }),
      ),
    );
  });

  it("treats a malformed id as not found", async () => {
    render("/learn/manage/exercises/not-a-uuid");
    expect(
      await screen.findByText("This exercise doesn't exist"),
    ).toBeInTheDocument();
    expect(api.learning.exercise).not.toHaveBeenCalled();
  });
});
