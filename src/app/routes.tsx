import { createBrowserRouter, Outlet } from "react-router";
import { RequireAuth } from "./components/auth/RequireAuth";
import { AuthProvider } from "./context/authContext";
import { NotificationProvider } from "./context/notificationContext";
import { ThemeProvider } from "./context/themeContext";
import { IdeLayout } from "./layouts/ide/IdeLayout";
import { LearnLayout } from "./layouts/learn/LearnLayout";
import { PublicLayout } from "./layouts/public/PublicLayout";
import { CourseDetail } from "./pages/CourseDetail";
import { DesignSystem } from "./pages/DesignSystem";
import { Exercise } from "./pages/Exercise";
import { Home } from "./pages/Home";
import { LearningPathDetail } from "./pages/LearningPathDetail";
import { LearningPaths } from "./pages/LearningPaths";
import { LessonDetail } from "./pages/LessonDetail";
import { Login } from "./pages/Login";
import { NotFound } from "./pages/NotFound";

function AppProviders() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <Outlet />
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export const router = createBrowserRouter([
  {
    Component: AppProviders,
    children: [
      {
        Component: PublicLayout,
        children: [
          { path: "/", Component: Home },
          { path: "/design-system", Component: DesignSystem },
        ],
      },
      {
        Component: RequireAuth,
        children: [
          {
            path: "/learn",
            Component: LearnLayout,
            children: [
              { index: true, Component: LearningPaths },
              { path: "paths/:pathSlug", Component: LearningPathDetail },
              { path: "courses/:courseSlug", Component: CourseDetail },
              {
                path: "courses/:courseSlug/lessons/:lessonSlug",
                Component: LessonDetail,
              },
            ],
          },
          {
            Component: IdeLayout,
            children: [
              { path: "/learn/exercises/:exerciseId", Component: Exercise },
            ],
          },
        ],
      },
      { path: "/login", Component: Login },
      { path: "*", Component: NotFound },
    ],
  },
]);
