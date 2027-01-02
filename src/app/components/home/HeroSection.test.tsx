import { act, fireEvent, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderWithRouter } from "@/test/render";
import { HeroSection } from "./HeroSection";

vi.mock("@/app/context/auth", () => ({
  useAuth: () => ({ isAuthenticated: false, user: null }),
}));
vi.mock("@/app/lib/constant", () => ({
  VITE_SIX_CODE_URL: "https://accounts.example.com/register",
}));

const tab = (name: string) => screen.getByRole("tab", { name });

describe("HeroSection", () => {
  afterEach(() => vi.useRealTimers());

  it("leads to paths, exercises and account creation", () => {
    renderWithRouter(<HeroSection />);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Learn to code by actually writing code.",
    );
    for (const [name, href] of [
      ["Explore learning paths", "/learn/paths"],
      ["Try an exercise", "/learn/exercises"],
      ["Create one", "https://accounts.example.com/register"],
    ]) {
      expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
    }
  });

  it("switches the code, verdict and tests with the attempt", async () => {
    renderWithRouter(<HeroSection />);
    expect(screen.getByRole("status")).toHaveTextContent("Passed");
    expect(screen.getByText("3 of 3 passed")).toBeInTheDocument();

    await userEvent.click(tab("Attempt 1"));
    expect(screen.getByRole("status")).toHaveTextContent("Not passed");
    expect(screen.getByText("2 of 3 passed")).toBeInTheDocument();
    expect(screen.getByText("Wrong answer")).toBeInTheDocument();
  });

  it("opens the sample's other file", async () => {
    renderWithRouter(<HeroSection />);
    await userEvent.click(tab("main.js"));
    expect(screen.getByRole("tabpanel", { name: "main.js" })).toHaveTextContent(
      "console.log",
    );
  });

  it("replays the assessment on submit", () => {
    vi.useFakeTimers();
    renderWithRouter(<HeroSection />);
    fireEvent.click(screen.getByRole("button", { name: "Submit" }));
    expect(screen.getByRole("status")).toHaveTextContent("Assessing");
    expect(screen.queryByText("3 of 3 passed")).toBeNull();
    act(() => vi.advanceTimersByTime(1500));
    expect(screen.getByRole("status")).toHaveTextContent("Passed");
  });

  it("keeps the hidden test's data private", () => {
    renderWithRouter(<HeroSection />);
    const hidden = screen.getByText("Hidden test 3").closest("li")!;
    expect(within(hidden).getByText(/stay private/)).toBeInTheDocument();
    expect(within(hidden).queryByText(/Expected/)).toBeNull();
  });
});
