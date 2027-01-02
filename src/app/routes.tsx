import type { ComponentType } from "react";
import { createBrowserRouter, type RouteObject } from "react-router";
import { RequireAuth } from "./components/auth/RequireAuth";
import { RequireContentAccess } from "./components/manage/RequireContentAccess";
import { AppLoading } from "./components/layout/AppLoading";
import { AppProviders } from "./context/AppProviders";
import { IdeLayout } from "./layouts/ide/IdeLayout";
import { LearnLayout } from "./layouts/learn/LearnLayout";
import { PublicLayout } from "./layouts/public/PublicLayout";
import { NotFound } from "./pages/NotFound";
import { RouteError } from "./pages/RouteError";

/** Loads a page's chunk on first visit, so Monaco and the catalog stay out of the entry bundle. */
const page =
  <M extends Record<string, ComponentType>>(
    load: () => Promise<M>,
    name: keyof M,
  ) =>
  async () => ({ Component: (await load())[name] });

/**
 * Each layout's pages sit under a pathless route that owns the error boundary, so a
 * crashing page is replaced inside its layout and the navigation stays usable.
 */
export const routes: RouteObject[] = [
  {
    Component: AppProviders,
    ErrorBoundary: RouteError,
    HydrateFallback: AppLoading,
    children: [
      {
        Component: PublicLayout,
        children: [
          {
            ErrorBoundary: RouteError,
            children: [
              { path: "/", lazy: page(() => import("./pages/Home"), "Home") },
              {
                path: "/design-system",
                lazy: page(
                  () => import("./pages/DesignSystem"),
                  "DesignSystem",
                ),
              },
            ],
          },
        ],
      },
      {
        Component: RequireAuth,
        children: [
          {
            path: "/learn",
            Component: LearnLayout,
            children: [
              {
                ErrorBoundary: RouteError,
                children: [
                  {
                    index: true,
                    lazy: page(() => import("./pages/Dashboard"), "Dashboard"),
                  },
                  {
                    path: "paths",
                    lazy: page(
                      () => import("./pages/LearningPaths"),
                      "LearningPaths",
                    ),
                  },
                  {
                    path: "exercises",
                    lazy: page(() => import("./pages/Exercises"), "Exercises"),
                  },
                  {
                    path: "progress",
                    lazy: page(() => import("./pages/Progress"), "Progress"),
                  },
                  {
                    path: "contests",
                    lazy: page(() => import("./pages/Contests"), "Contests"),
                  },
                  {
                    path: "contests/:contestId",
                    lazy: page(
                      () => import("./pages/ContestDetail"),
                      "ContestDetail",
                    ),
                  },
                  {
                    path: "contests/:contestId/leaderboard",
                    lazy: page(
                      () => import("./pages/ContestLeaderboard"),
                      "ContestLeaderboard",
                    ),
                  },
                  {
                    path: "manage",
                    Component: RequireContentAccess,
                    children: [
                      {
                        index: true,
                        lazy: page(
                          () => import("./pages/ManagePaths"),
                          "ManagePaths",
                        ),
                      },
                      {
                        path: "paths/:pathId",
                        lazy: page(
                          () => import("./pages/ManagePath"),
                          "ManagePath",
                        ),
                      },
                      {
                        path: "courses/:courseId",
                        lazy: page(
                          () => import("./pages/ManageCourse"),
                          "ManageCourse",
                        ),
                      },
                      {
                        path: "lessons/new",
                        lazy: page(
                          () => import("./pages/ManageLesson"),
                          "ManageLesson",
                        ),
                      },
                      {
                        path: "execution-profiles",
                        lazy: page(
                          () => import("./pages/ManageExecutionProfiles"),
                          "ManageExecutionProfiles",
                        ),
                      },
                      {
                        path: "execution-profiles/:profileId",
                        lazy: page(
                          () => import("./pages/ManageExecutionProfile"),
                          "ManageExecutionProfile",
                        ),
                      },
                      {
                        path: "assessment-profiles",
                        lazy: page(
                          () => import("./pages/ManageAssessmentProfiles"),
                          "ManageAssessmentProfiles",
                        ),
                      },
                      {
                        path: "assessment-profiles/:profileId",
                        lazy: page(
                          () => import("./pages/ManageAssessmentProfile"),
                          "ManageAssessmentProfile",
                        ),
                      },
                      {
                        path: "contests",
                        lazy: page(
                          () => import("./pages/ManageContests"),
                          "ManageContests",
                        ),
                      },
                      {
                        path: "contests/new",
                        lazy: page(
                          () => import("./pages/ManageContest"),
                          "ManageContest",
                        ),
                      },
                      {
                        path: "contests/:contestId",
                        lazy: page(
                          () => import("./pages/ManageContest"),
                          "ManageContest",
                        ),
                      },
                      {
                        path: "exercises",
                        lazy: page(
                          () => import("./pages/ManageExercises"),
                          "ManageExercises",
                        ),
                      },
                      {
                        path: "exercises/new",
                        lazy: page(
                          () => import("./pages/ManageExercise"),
                          "ManageExercise",
                        ),
                      },
                      {
                        path: "exercises/:exerciseId",
                        lazy: page(
                          () => import("./pages/ManageExercise"),
                          "ManageExercise",
                        ),
                      },
                      {
                        path: "lessons/:lessonId",
                        lazy: page(
                          () => import("./pages/ManageLesson"),
                          "ManageLesson",
                        ),
                      },
                    ],
                  },
                  {
                    path: "paths/:pathId",
                    lazy: page(
                      () => import("./pages/LearningPathDetail"),
                      "LearningPathDetail",
                    ),
                  },
                  {
                    path: "courses/:courseId",
                    lazy: page(
                      () => import("./pages/CourseDetail"),
                      "CourseDetail",
                    ),
                  },
                  {
                    path: "courses/:courseId/lessons/:lessonId",
                    lazy: page(
                      () => import("./pages/LessonDetail"),
                      "LessonDetail",
                    ),
                  },
                ],
              },
            ],
          },
          {
            Component: IdeLayout,
            children: [
              {
                path: "/learn/exercises/:exerciseId",
                ErrorBoundary: RouteError,
                lazy: page(() => import("./pages/Exercise"), "Exercise"),
              },
              {
                path: "/learn/contests/:contestId/exercises/:contestExerciseId",
                ErrorBoundary: RouteError,
                lazy: page(
                  () => import("./pages/ContestExercise"),
                  "ContestExercise",
                ),
              },
            ],
          },
        ],
      },
      { path: "/login", lazy: page(() => import("./pages/Login"), "Login") },
      { path: "*", Component: NotFound },
    ],
  },
];

export const router = createBrowserRouter(routes);
