import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderResult } from "@testing-library/react";
import {
  createMemoryRouter,
  RouterProvider,
  type RouteObject,
} from "react-router";

interface RenderedRoutes extends RenderResult {
  router: ReturnType<typeof createMemoryRouter>;
  queryClient: QueryClient;
}

/**
 * Renders routes in a memory router with a fresh, non-retrying query client, so each
 * test starts from an empty cache and a failed query settles immediately.
 */
export function renderRoutes(
  routes: RouteObject[],
  initialPath = "/",
): RenderedRoutes {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const router = createMemoryRouter(routes, { initialEntries: [initialPath] });

  const result = render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { ...result, router, queryClient };
}

/** Renders one element at `/` — for components that need a router (links) but no params. */
export function renderWithRouter(element: React.ReactElement): RenderedRoutes {
  return renderRoutes([{ path: "/", element }]);
}
