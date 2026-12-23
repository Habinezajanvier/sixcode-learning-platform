import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ErrorState } from "./error-state";

const appError = (statusCode: number): AppError => ({
  code: "X",
  message: "Database is down",
  statusCode,
});

describe("ErrorState", () => {
  it("is announced as an alert", () => {
    render(<ErrorState error={appError(500)} entity="course" />);
    expect(screen.getByRole("alert")).toBeInTheDocument();
  });

  it("names the missing entity on a 404 and offers no retry", () => {
    render(
      <ErrorState error={appError(404)} entity="course" onRetry={vi.fn()} />,
    );
    expect(screen.getByText("This course doesn't exist")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /try again/i })).toBeNull();
  });

  it("explains a 403 without offering a retry", () => {
    render(
      <ErrorState error={appError(403)} entity="contest" onRetry={vi.fn()} />,
    );
    expect(
      screen.getByText("You don't have access to this contest"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /try again/i })).toBeNull();
  });

  it("shows the backend message for server errors and retries on click", async () => {
    const onRetry = vi.fn();
    render(
      <ErrorState error={appError(500)} entity="lesson" onRetry={onRetry} />,
    );
    expect(screen.getByText("Couldn't load this lesson")).toBeInTheDocument();
    expect(screen.getByText("Database is down")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("offers a retry when offline", () => {
    render(<ErrorState error={appError(0)} onRetry={vi.fn()} />);
    expect(screen.getByText("Can't reach the server")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /try again/i })).toBeVisible();
  });

  it("renders an extra action beside the retry", () => {
    render(
      <ErrorState
        error={appError(500)}
        onRetry={vi.fn()}
        action={<a href="/learn">Back</a>}
      />,
    );
    expect(screen.getByRole("link", { name: "Back" })).toBeInTheDocument();
  });
});
