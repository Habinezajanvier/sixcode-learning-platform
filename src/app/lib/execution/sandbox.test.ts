import { afterEach, describe, expect, it, vi } from "vitest";
import { openSandbox } from "./sandbox";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("openSandbox", () => {
  it("sandboxes the iframe to scripts only, with no same-origin access", () => {
    const container = document.createElement("div");
    openSandbox({
      document: "<p>hi</p>",
      container,
      visible: true,
      onMessage: vi.fn(),
    });

    const iframe = container.querySelector("iframe")!;
    expect(iframe.getAttribute("sandbox")).toBe("allow-scripts");
    expect(iframe).toHaveAttribute("title", "Program preview");
    expect(iframe.srcdoc).toBe("<p>hi</p>");
  });

  it("hides a console sandbox from assistive technology", () => {
    openSandbox({
      document: "",
      container: document.body,
      visible: false,
      onMessage: vi.fn(),
    });
    expect(document.querySelector("iframe")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("removes the iframe on close", () => {
    const sandbox = openSandbox({
      document: "",
      container: document.body,
      visible: false,
      onMessage: vi.fn(),
    });
    sandbox.close();
    expect(document.querySelector("iframe")).toBeNull();
  });
});
