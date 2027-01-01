import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { RequireContentAccess } from "@/app/components/manage/RequireContentAccess";
import { NotificationProvider } from "@/app/context/notificationContext";
import { renderRoutes } from "@/test/render";
import { ManageExecutionProfile } from "./ManageExecutionProfile";
import { ManageExecutionProfiles } from "./ManageExecutionProfiles";

const api = vi.hoisted(() => ({
  profiles: {
    execution: { create: vi.fn(), update: vi.fn(), remove: vi.fn() },
    executionProfilePage: vi.fn(),
    executionProfile: vi.fn(),
  },
}));
vi.mock("@/app/lib/api", () => ({ default: api }));
vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({ user: { id: "u1", permissions: ["academy"] } }),
}));

const ID = "00000000-0000-4000-8000-0000000000a9";
const ok = <T,>(data: T) => ({ success: true, data });

// As the backend sends it: with the server-only settings the screens must never show.
const profile = {
  id: ID,
  createdAt: "2027-01-01T00:00:00Z",
  updatedAt: "2027-01-01T00:00:00Z",
  name: "Python 3.12",
  runtimeType: "container",
  provider: "judge0",
  language: "python",
  languageVersion: "3.12",
  providerLanguageKey: "71",
  executionMode: "batch",
  entryPoint: "main.py",
  timeLimit: 2000,
  timeout: 5000,
  memoryLimit: 256,
  cpuLimit: 1000,
  maxOutputSize: 65536,
  maxSourceSize: 262144,
  networkAccess: "disabled",
  maxRetries: 2,
  compileCommand: "gcc-secret",
  runCommand: "python3 /opt/secret-runner.py",
  environment: { API_TOKEN: "hunter2" },
  sandbox: { allowedCapabilities: ["SYS_ADMIN"] },
  configuration: { internalHost: "judge0.internal" },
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
          { path: "execution-profiles", element: <ManageExecutionProfiles /> },
          {
            path: "execution-profiles/:profileId",
            element: <ManageExecutionProfile />,
          },
        ],
      },
    ],
    url,
  );

const SECRETS = /secret|hunter2|API_TOKEN|SYS_ADMIN|judge0\.internal/;

beforeEach(() => {
  vi.clearAllMocks();
  api.profiles.executionProfilePage.mockResolvedValue({
    success: true,
    data: [profile],
    meta: { page: 1, limit: 20, total: 1, totalPages: 1, hasNext: false },
  });
  api.profiles.executionProfile.mockResolvedValue(ok(profile));
  api.profiles.execution.create.mockResolvedValue(ok(profile));
  api.profiles.execution.update.mockResolvedValue(ok(profile));
});

describe("execution profiles", () => {
  it("lists profiles with their runtime and limits, filtering on the backend", async () => {
    render("/learn/manage/execution-profiles");

    expect(
      (await screen.findAllByRole("link", { name: "Python 3.12" }))[0],
    ).toBeInTheDocument();
    expect(screen.getAllByText("2000 ms · 256 MB")[0]).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Execution profiles" }),
    ).toHaveAttribute("aria-current", "page");

    await userEvent.selectOptions(screen.getByLabelText("Runs on"), "browser");
    await waitFor(() =>
      expect(api.profiles.executionProfilePage).toHaveBeenLastCalledWith(
        expect.objectContaining({ runtimeType: "browser", page: 1 }),
        expect.anything(),
      ),
    );
  });

  it("creates a profile with only the fields it manages", async () => {
    const { router } = render("/learn/manage/execution-profiles");
    await userEvent.click(
      await screen.findByRole("button", { name: "New profile" }),
    );
    const dialog = await screen.findByRole("dialog");
    const type = (label: RegExp, value: string) =>
      userEvent.type(within(dialog).getByLabelText(label), value);

    await type(/^Name/, "Go 1.22");
    await type(/^Language/, "go");
    await type(/Time limit/, "3000");
    await type(/Timeout/, "2000");
    await type(/Memory limit/, "128");
    await type(/CPU/, "500");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Create profile" }),
    );
    expect(
      await within(dialog).findByText(
        "Server profiles need the provider's language id.",
      ),
    ).toBeInTheDocument();
    expect(
      within(dialog).getByText(
        "The timeout can't be shorter than the time limit.",
      ),
    ).toBeInTheDocument();

    await type(/Provider language id/, "60");
    await userEvent.clear(within(dialog).getByLabelText(/Timeout/));
    await type(/Timeout/, "6000");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Create profile" }),
    );

    await waitFor(() =>
      expect(api.profiles.execution.create).toHaveBeenCalledWith({
        name: "Go 1.22",
        runtimeType: "container",
        provider: "judge0",
        language: "go",
        languageVersion: null,
        providerLanguageKey: "60",
        executionMode: "batch",
        entryPoint: null,
        timeLimit: 3000,
        timeout: 6000,
        memoryLimit: 128,
        cpuLimit: 500,
        maxOutputSize: 65536,
        maxSourceSize: 262144,
        maxRetries: 2,
      }),
    );
    await waitFor(() =>
      expect(router.state.location.pathname).toBe(
        `/learn/manage/execution-profiles/${ID}`,
      ),
    );
  });

  it("shows a profile's configuration but never its server-only settings", async () => {
    render(`/learn/manage/execution-profiles/${ID}`);

    expect(
      await screen.findByRole("heading", { name: "Python 3.12" }),
    ).toBeInTheDocument();
    expect(screen.getByText("64 KB")).toBeInTheDocument();
    expect(screen.getByText("Disabled")).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(SECRETS);

    await userEvent.click(screen.getByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    expect(document.body.textContent).not.toMatch(SECRETS);
    for (const input of within(dialog).getAllByRole("textbox")) {
      expect((input as HTMLInputElement).value).not.toMatch(SECRETS);
    }

    await userEvent.clear(within(dialog).getByLabelText(/Memory limit/));
    await userEvent.type(within(dialog).getByLabelText(/Memory limit/), "512");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Save changes" }),
    );

    await waitFor(() =>
      expect(api.profiles.execution.update).toHaveBeenCalled(),
    );
    const [id, body] = api.profiles.execution.update.mock.calls[0];
    expect(id).toBe(ID);
    expect(body).toMatchObject({ memoryLimit: 512, providerLanguageKey: "71" });
    for (const key of [
      "compileCommand",
      "runCommand",
      "environment",
      "sandbox",
      "networkAccess",
      "configuration",
    ]) {
      expect(body).not.toHaveProperty(key);
    }
    await waitFor(() =>
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument(),
    );
  });

  it("keeps the edit open when the backend refuses it", async () => {
    api.profiles.execution.update.mockRejectedValue(new Error("too long"));
    render(`/learn/manage/execution-profiles/${ID}`);

    await userEvent.click(await screen.findByRole("button", { name: "Edit" }));
    const dialog = await screen.findByRole("dialog");
    await userEvent.click(
      within(dialog).getByRole("button", { name: "Save changes" }),
    );
    await waitFor(() =>
      expect(api.profiles.execution.update).toHaveBeenCalled(),
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("treats a malformed id as not found", async () => {
    render("/learn/manage/execution-profiles/nope");
    expect(
      await screen.findByText("This execution profile doesn't exist"),
    ).toBeInTheDocument();
    expect(api.profiles.executionProfile).not.toHaveBeenCalled();
  });
});
