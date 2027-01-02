import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Reveal } from "./reveal";

const disconnect = vi.fn();
let report: (isIntersecting: boolean, top: number) => void;

function stubObserver() {
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: IntersectionObserverCallback) {
        report = (isIntersecting, top) =>
          act(() =>
            callback(
              [
                { isIntersecting, boundingClientRect: { top } },
              ] as IntersectionObserverEntry[],
              this as unknown as IntersectionObserver,
            ),
          );
      }
      observe = vi.fn();
      disconnect = disconnect;
    },
  );
}

const state = () => screen.getByText("Content").getAttribute("data-state");

describe("Reveal", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    disconnect.mockClear();
  });

  it("never hides its content where there is no observer", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<Reveal>Content</Reveal>);
    expect(state()).toBe("idle");
  });

  it("hides content below the fold, then shows it once", () => {
    stubObserver();
    render(<Reveal>Content</Reveal>);
    report(false, 1200);
    expect(state()).toBe("hidden");
    report(true, 600);
    expect(state()).toBe("shown");
    expect(disconnect).toHaveBeenCalled();
  });

  it("shows content already scrolled past", () => {
    stubObserver();
    render(<Reveal>Content</Reveal>);
    report(false, -900);
    expect(state()).toBe("shown");
  });
});
