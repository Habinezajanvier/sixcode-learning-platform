import type { RouteObject } from "react-router";
import { describe, expect, it } from "vitest";
import { IdeLayout } from "./layouts/ide/IdeLayout";
import { LearnLayout } from "./layouts/learn/LearnLayout";
import { PublicLayout } from "./layouts/public/PublicLayout";
import { routes } from "./routes";

const flatten = (list: RouteObject[]): RouteObject[] =>
  list.flatMap((route) => [route, ...flatten(route.children ?? [])]);

const label = (route: RouteObject) => route.path ?? "(index)";

/** Lazy pages under `list` that no boundary between them and the layout would catch. */
const unguarded = (list: RouteObject[], guarded = false): string[] =>
  list.flatMap((route) => {
    const safe = guarded || !!route.ErrorBoundary;
    return [
      ...(route.lazy && !safe ? [label(route)] : []),
      ...unguarded(route.children ?? [], safe),
    ];
  });

describe("routes", () => {
  const all = flatten(routes);

  it.each(
    all
      .filter((route) => typeof route.lazy === "function")
      .map((route) => [label(route), route] as const),
  )("%s lazy-loads a page component", async (_path, route) => {
    const load = route.lazy as () => Promise<{ Component?: unknown }>;
    const { Component } = await load();
    expect(typeof Component).toBe("function");
  });

  it.each([
    ["PublicLayout", PublicLayout],
    ["LearnLayout", LearnLayout],
    ["IdeLayout", IdeLayout],
  ])("catches page errors inside %s so its chrome survives", (_, layout) => {
    const layoutRoute = all.find((route) => route.Component === layout);
    expect(layoutRoute).toBeDefined();
    expect(unguarded(layoutRoute!.children ?? [])).toEqual([]);
  });
});
