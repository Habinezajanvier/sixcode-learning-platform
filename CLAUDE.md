# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev            # start dev server (Vite)
pnpm build          # production build
pnpm typecheck      # type-check both TS projects (tsc -b)
pnpm format         # format the repo with Prettier
pnpm format:check   # verify formatting without writing
```

Prettier owns all formatting. `prettier-plugin-tailwindcss` sorts Tailwind classes, including those passed to `cn()` and `cva()` — never hand-order classes.

The `@` alias resolves to `./src` — use it for all imports.

## Environment

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the backend.

## Brand & design tokens

- **Colors** come from the SixCode brand: mint `#A2D5C6` (with `mint-light`, `mint-dark`, `mint-deep`), teal `#0B7D5D` for mint text on light backgrounds, ink `#0B0B0B` and paper `#F6F6F6`. Defined in `src/styles/theme.css`.
- **Fonts**: System UI (display, h1–h2, wordmark — `font-display`), Inter (body, UI), Geist Mono (code, technical data). Use `<Typography variant="...">` for the type scale.
- Dark is the default theme. `ThemeProvider` toggles the `.dark` class; `index.html` applies the stored theme before first paint.
- Use `text-brand` for mint accent text — it switches between teal (light) and mint (dark) to stay readable. Never put raw `text-brand-mint` on a light background.
- `/design-system` renders every token and primitive — update it when adding one.

## Architecture

- `src/app/lib/api/` — `publicApi` (unauthenticated) and the default `axiosInstance` (bearer token; a 401 signs the user out, since the platform issues no refresh token). Both retry network/5xx errors, normalise failures to `AppError` and dispatch `api:error`. Feature endpoints live in `features/<domain>.api.ts`, registered on the `Api` class in `index.ts`.
- `src/app/lib/api/mock/` — in-memory stand-in for the backend until it ships: `seed/` holds one array per table (paths → courses → modules → lessons → exercises, linked by foreign key and ordered by `position`), `learning.queries.ts` composes the payloads the backend will return. `learning.api.ts` calls it through `mockResponse`; swap those bodies for axios calls and delete the folder — hooks and pages stay as they are.
- `src/app/lib/learning.ts` — `learnPaths` URL builders (always link through them) and learning display helpers. `src/app/lib/codeRunner.ts` runs JavaScript in a throwaway Web Worker with a timeout; other languages wait for the execution service.
- `src/app/lib/session.ts` — token and user storage, shared by the request layer and `AuthContext`.
- `src/app/hooks/<domain>.hooks.ts` — TanStack Query hooks. Query keys come from `src/app/lib/queryKeys.ts`.
- `src/app/context/` — providers composed in `AppProviders` (`src/app/routes.tsx`): `AuthProvider → ThemeProvider → NotificationProvider`.
- `NotificationProvider` toasts every `api:error` centrally; use `useNotification().notify()` for feedback and `useReportError()` only for errors the request layer does not raise.
- `src/app/layouts/` — route shells: `PublicLayout` (marketing), `LearnLayout` (`/learn` catalog, courses, lessons) and `IdeLayout` (full-viewport exercise IDE at `/learn/exercises/:id`).
- `src/app/components/learning/` and `src/app/components/ide/` — the learner catalog and the exercise IDE. Exercise drafts live in localStorage (`exerciseWorkspace.hooks.ts`); lesson progress lives in the mock DB until the backend owns it.
- `src/app/components/ui/` — shadcn-style primitives (Radix + Tailwind v4 + cva). Shared prop types go in `ui/types/<component>.ts`.
- `src/app/components/forms/` — react-hook-form + Zod forms; schemas live in `src/app/lib/zod-schema/` and are re-exported from its `index.ts`.
- `src/app/components/<feature>/` — feature components; `src/app/pages/` — route components.
- `src/app/lib/types.d.ts` — ambient backend/data types (`IUser`, `AppError`, `ServerResponse<T>`, …), no import needed.
- `src/stubs/` — static fixtures for the design system only; never import into feature code.

## Best practices

- One exported component per file (ui primitive families excepted); keep files under ~150 lines.
- Use `<Card>` for surfaces, `<StatGridCard>` for metric rows and `<Section>` for titled page sections.
- Use `<Alert>` for persistent inline messages and `notify()` toasts for transient feedback.
- List screens use `<DataTable>` from `ui/data-table` with columns defined in a `<feature>Columns.tsx` file; it switches to stacked cards below `md`, so set `mobileRole` on columns where the default placement is wrong. With no rows it renders `<EmptyState>` in place of the grid — pass `emptyTitle`/`emptyDescription`, or your own `emptyState` node.
- Styling through Tailwind utilities and design tokens only — no hex values in components, no `tailwind.config.js`.
- Never call axios from a component — go through a hook. Mutations invalidate the `all()` key of every affected domain.
- Avoid `any`; use `unknown` at boundaries and narrow (`isAppError`).

### Comments

- Delete narration, section banners, commented-out code and untracked TODOs.
- Keep only the _why_ a reader cannot infer from the code, in one line.
- JSDoc on every exported function, hook and helper outside `components/`, describing intent — no `@param`/`@returns` restating types.
- No JSDoc on components unless their usage is non-obvious.

### Git

- Branches: `<type>/<short-slug>`. Commits: imperative present tense.
