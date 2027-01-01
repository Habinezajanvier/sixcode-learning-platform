# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev            # start dev server (Vite)
pnpm build          # production build
pnpm typecheck      # type-check both TS projects (tsc -b)
pnpm lint           # ESLint (typescript-eslint, react-hooks, react-refresh)
pnpm test           # Vitest, once; `pnpm test:watch` / `pnpm test:coverage`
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
- Backend contract: the sibling `sixcode-learning-backend` repo (NestJS, Swagger at `/api/docs` outside production) is the source of truth. Ids are UUIDs; lists return `{ data, meta }` with `hasNext`, default to newest first (pass `orderBy: "position"` for authored order) and cap `limit` at 100. Every method takes `RequestOptions`; queries pass `queryRequest({ signal })` so requests cancel with the query and stay silent. `request.ts` holds `fetchAllPages` for screens that need a whole list.
- Sample data, only where the backend has no endpoint yet: it lives in the feature's api module (today `features/dashboard.api.ts`) and returns the proposed contract — typed in `types.d.ts` under "Proposed contracts" — so integrating means swapping method bodies. Sections rendering it carry `<SampleDataBadge />` and no links (sample ids lead nowhere). Never mix sample rows into real data.
- Ambient types in `types.d.ts` mirror the backend models. Leave out fields learners must never rely on (assessment configuration, hidden tests) even when the backend sends them.
- `src/app/lib/learning.ts` — `learnPaths` URL builders (always link through them), the client-side `ICourseOutline` and navigation helpers. `src/app/lib/exercise.ts` picks an exercise's language, files and entry point. `src/app/lib/execution/` runs browser-runtime exercises: `executionPlan` picks console or preview from the files, `esbuild-wasm` compiles TypeScript, JSX and imports in a Web Worker (loaded on first need; React comes from the `virtual:sandbox-vendor` Vite module, never a CDN), and `runProgram` runs the result in an iframe sandboxed to `allow-scripts` only, talking over a private MessageChannel whose every message passes `parseSandboxMessage`. Learner code never runs in the app's origin; never add `allow-same-origin` or other sandbox flags. A preview shares its page's thread, so its scripts are loop-guarded first (`loopGuard.ts`, acorn). Browser Python runs on Pyodide in a worker inside the sandbox; its files are handed over as data (`pythonRuntime.ts`, `pythonSandbox.ts`), so it never loads from a CDN or across origins. Runner failures (`setup` errors, `unavailable` status) are never shown as faults in the learner's code. Components reach it through `hooks/codeRunner.hooks.ts`.
- Progress figures (counts, `percentage`, completion) come from `/progress/*` and are displayed as given — never recompute them. Route ids are checked with `isUuid` before any request; a malformed id renders `notFound()`.
- `src/app/lib/session.ts` — token and user storage, shared by the request layer and `AuthContext`.
- `src/app/hooks/<domain>.hooks.ts` — TanStack Query hooks. Query keys come from `src/app/lib/queryKeys.ts`.
- `src/app/context/` — providers composed in `AppProviders.tsx`, the root route component: `AuthProvider → ThemeProvider → NotificationProvider`.
- `src/app/routes.tsx` — the route tree. Layouts load eagerly; every page loads through `lazy: page(...)` so heavy pages (Monaco, the IDE) stay out of the entry bundle. Each layout's pages sit under a pathless route with `ErrorBoundary: RouteError`, so a crashing page is replaced inside its layout; the root boundary catches the rest. `routes.test.ts` enforces both.
- `NotificationProvider` toasts every `api:error` centrally; use `useNotification().notify()` for feedback and `useReportError()` only for errors the request layer does not raise.
- `src/app/layouts/` — route shells: `PublicLayout` (marketing), `LearnLayout` (`/learn` dashboard, `/learn/paths` catalog, `/learn/exercises`, `/learn/progress`, `/learn/contests`, `/learn/contests/:contestId`, courses, lessons) and `IdeLayout` (full-viewport exercise IDE at `/learn/exercises/:id`).
- Lessons render through `learning/markdown/Markdown` (react-markdown + remark-gfm; raw HTML is never rendered). `lib/markdown.ts` prepares a lesson (`lessonDocument`): it drops a leading title that repeats the lesson's, extracts headings for the contents list, and reads the typed `payload` of video and interactive lessons through `lib/lessonMedia.ts` (`content` is then the notes). Provider URLs are rechecked (https, provider's domain) before they become embeds; uploaded videos, posters and captions play through signed links (`useSignedFileUrls`), since media elements cannot send the bearer token. Opening a lesson records a visit (`useRecordLessonVisit`); the scroll position is kept per lesson in localStorage.
- `src/app/components/learning/` and `src/app/components/ide/` — the learner catalog and the exercise IDE. Exercise drafts live in localStorage per exercise and language (`lib/drafts.ts`, `exerciseWorkspace.hooks.ts`), saved on every edit along with the files the learner added or deleted (`lib/workspaceState.ts`; learners may add files anywhere and rename or delete any file but the entry point, required and read-only ones, with paths checked by `lib/workspaceFiles.ts` as the backend checks submissions); tabs on the same exercise stay in sync through the `storage` event, and learner code is never discarded without a `ConfirmDialog`; progress lives in the backend. IDE panels resize with `ui/resize-handle` and remember their size (`usePanelSize`); below `lg` they collapse to one panel at a time. Run output (Preview and Console) and assessment results stay in separate tabs. A run's status reads through `runStatus` (`lib/execution/status.ts`); Clear console never stops a live page, Reload page reruns the code that last ran, and error locations (compile errors, Python traceback frames) open the file at the line through `CodeEditorHandle.revealPosition`. Editor features (language switch, format, settings, shortcuts) sit in `ide/EditorToolbar`; anything that needs the editor instance goes through `CodeEditorHandle`, and `lib/exercise.ts` maps files to Monaco languages. Python formats with Ruff (`@wasm-fmt/ruff_fmt`, about 1 MB, loaded on first use in `lib/pythonFormatter.ts`).
- `src/app/components/ui/` — shadcn-style primitives (Radix + Tailwind v4 + cva). Shared prop types go in `ui/types/<component>.ts`.
- `src/app/components/forms/` — react-hook-form + Zod forms; schemas live in `src/app/lib/zod-schema/` and are re-exported from its `index.ts`.
- `src/app/components/<feature>/` — feature components; `src/app/pages/` — route components.
- Submissions go only through the backend (`submissions.api.ts`), never to Judge0 or another provider. Every submit sends a fresh `Idempotency-Key`, so the request layer's retries can't submit twice; `useSubmission` polls an attempt while `isSubmissionInProgress` and refetches history and progress once it settles. Only container profiles are submitted (`canSubmit`); browser profiles are checked with Run. A `failed` submission is a platform problem and never reads as a wrong answer. Server execution reads through `lib/submissionExecution.ts`: `executionStage` (pending → queued → running → executed, or failed/cancelled) from the backend's submission and job statuses, and `executionIssues` from the assessment's and tests' failure reasons. A `timed_out` or `failed` execution job is the platform's failure, not the learner's time limit. Assessment results (`ide/AssessmentSummary`, worded by `lib/assessment.ts`) sit in their own section apart from execution: marks, percentage and pass or fail are shown as the assessment gives them, never computed from scores or tests, and an `error` assessment reads as "Couldn't be assessed", never as a fail. Grading reads through `gradingView`: binary, partial, or weighted when tests carry different `maxMarks` (the profile's weighting flag is never sent to learners), and a completed `manual` assessment is labelled as reviewed with "Reviewer feedback". `ide/TestCaseResults` lists each test's verdict and released marks; a hidden test shows only its number, verdict and marks — never its title, input, call or expected result, whatever the response holds — and a visible test with detailed feedback shows its expected result beside what the code produced (`ide/TestCaseData`); on a wrong answer only, `lib/outputDiff.ts` marks the lines that differ and draws their whitespace, since the grader's comparison rules (trimming, case) are never sent to learners. The History tab lists attempts (`SubmissionHistory`) and opens one in place (`SubmissionAttempt`, the same `SubmissionSummary` as Results) with every assessment of it from `/submissions/:id/results` when it was re-assessed; past attempts and results are only ever listed, never replaced. Run output (`ExecutionResults`) lists only tests whose feedback carries `execution` (detailed visibility) and never a hidden test's output, whatever the response holds.
- Contests (`contests.api.ts`, `hooks/contests.hooks.ts`, `lib/contest.ts`, `components/contests/`) show the backend's status and dates as given: the backend's scheduler alone moves a contest on, so never derive "open" or "live" from the client clock. A learner's registration comes from `GET /contests/:id/registration`, where a 404 means not registered (`null`). Eligibility (the contest's learning path) is told beforehand from the learner's enrollments; the backend checks it again on registering. A contest's exercises arrive only once it has started (`exercises` absent before); its scoring and ranking configuration objects aren't used by the backend and are never shown. Registering (`useRegisterContest`) is the one silent mutation: the backend's refusal (closed, full, not eligible, wrong code) shows inline through `RegistrationError`, not as a toast. Which actions show comes from the contest and participant statuses (`registrationOffer`, `canWithdraw`); whether they succeed is the backend's answer. Private contests stay unlisted until joined through `JoinContestDialog` (`GET /contests/invitations/:code`). A participant's clock starts at the contest's start, or at registration if later. The contest workspace (`/learn/contests/:contestId/exercises/:contestExerciseId`, `components/contests/workspace/`) reuses the IDE through `ide/WorkspaceView`: practice (`ExerciseWorkspace`) and contest (`ContestWorkspace`) each supply a header, a `WorkspaceSubmission` (`useExerciseSubmission` / `useContestExerciseSubmission`) and a History tab. Its exercise (files and languages) comes from `GET /contests/:id/exercises/:contestExerciseId` (`useContestExercise`), never `/exercises/:id`, so contest-only exercises open; the backend serves it to registered participants once the contest has started. Contest drafts are saved apart (`draftKey(…, contestId)`); submissions go to `POST /contests/:id/submissions` and are then followed as ordinary submissions; the learner's points per exercise come from the leaderboard's `me` (`useContestStanding`), never summed here; the leaderboard (`/learn/contests/:contestId/leaderboard`, `components/contests/leaderboard/`, `useContestLeaderboard`) keeps the backend's order, ranks and totals — never sorted, ranked or summed here — and shows only what its `scope` allows (`own`: the learner's line alone). While scores move (`active`, `ended`) it follows the backend's socket.io `leaderboard` namespace (`lib/api/leaderboardSocket.ts`: `socket.io-client`, loaded on first use, every message passing `parseLeaderboardUpdate`) and polls every 30 seconds whenever updates aren't live or the page isn't the first, the only one pushed; clocks (`hooks/contestClock.hooks.ts`, `lib/contestSchedule.ts`) count down to the next milestone from the backend's status — registration closing, the start, the learner's deadline, the end — against the registration's `serverTime` (the device clock only when there is no registration) and only inform: the backend decides what is late. When a milestone passes, `useContestRefresh` (once a page, with no ticking clock) asks the backend again until its scheduler moves the status; contest and registration queries refetch on focus and reconnect. A participant whose time or contest is over is told inline and by toast (`ContestTimeNotice`), and keeps their drafts.
- New backend domains (progress, submissions, contests, admin) follow the same split: `lib/api/features/<domain>.api.ts` registered on `Api`, `hooks/<domain>.hooks.ts`, keys in `queryKeys.ts`, ambient types in `types.d.ts`, components in `components/<domain>/`.
- `src/app/lib/types.d.ts` — ambient backend/data types (`IUser`, `AppError`, `ServerResponse<T>`, …), no import needed.
- `src/stubs/` — static fixtures for the design system only; never import into feature code.

## Best practices

- One exported component per file (ui primitive families excepted); keep files under ~150 lines.
- Use `<Card>` for surfaces, `<StatGridCard>` for metric rows and `<Section>` for titled page sections.
- Use `<Alert>` for persistent inline messages and `notify()` toasts for transient feedback.
- Ask before irreversible actions with `<ConfirmDialog>` — never `window.confirm`. Return the mutation's promise from `onConfirm`; the dialog stays busy until it settles and stays open on failure. Other modals use the `dialog.tsx` family and always include a `DialogTitle`.
- Use `<Tabs>` for switchable panels and `<Breadcrumbs>` (in `ui/`) for hierarchy. Form controls (`Input`, `Textarea`, `Select`, `Checkbox`) are styled native elements, so `register` works unchanged.
- Show statuses with `<StatusBadge tone label>`. Each domain maps its backend statuses to a tone in its own module; the label always states the status in words.
- A busy button gets `aria-busy` and `<Spinner decorative />`, so it keeps its name while loading.
- Every screen that fetches data renders exactly one of: `<PageSkeleton>` (or a layout-shaped `<Skeleton>`) while pending, `<ErrorState error onRetry={refetch}>` on failure, `<EmptyState>` when there is nothing to show. `ErrorState` picks copy from the failure (404, 403, offline, server) and offers a retry only where one can help. Learning pages use `<LoadError>`, which adds the link back to the catalog.
- Query failures are shown inline, so their requests pass `silent: true`; mutation failures rely on the central `api:error` toast.
- List screens use `<DataTable>` from `ui/data-table` with columns defined in a `<feature>Columns.tsx` file; it switches to stacked cards below `md`, so set `mobileRole` on columns where the default placement is wrong. With no rows it renders `<EmptyState>` in place of the grid — pass `emptyTitle`/`emptyDescription`, or your own `emptyState` node.
- Styling through Tailwind utilities and design tokens only — no hex values in components, no `tailwind.config.js`.
- Never call axios from a component — go through a hook. Mutations invalidate the `all()` key of every affected domain.
- Avoid `any`; use `unknown` at boundaries and narrow (`isAppError`).

### Testing

- Tests sit beside the code as `*.test.ts(x)`; shared setup and helpers live in `src/test/` (`renderRoutes`, `renderWithRouter`).
- Query by role and label as a user would; never assert on Tailwind classes.
- `DataTable` renders its grid and card layouts at once (CSS picks one), so its controls appear twice in the DOM.

### Comments

- Delete narration, section banners, commented-out code and untracked TODOs.
- Keep only the _why_ a reader cannot infer from the code, in one line.
- JSDoc on every exported function, hook and helper outside `components/`, describing intent — no `@param`/`@returns` restating types.
- No JSDoc on components unless their usage is non-obvious.

### Git

- Branches: `<type>/<short-slug>`. Commits: imperative present tense.
