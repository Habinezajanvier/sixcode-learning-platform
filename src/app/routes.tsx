import { createBrowserRouter, Outlet } from "react-router";
import { AuthProvider } from "./context/authContext";
import { NotificationProvider } from "./context/notificationContext";
import { ThemeProvider } from "./context/themeContext";
import { PublicLayout } from "./layouts/public/PublicLayout";
import { DesignSystem } from "./pages/DesignSystem";
import { Home } from "./pages/Home";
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
      { path: "/login", Component: Login },
      { path: "*", Component: NotFound },
    ],
  },
]);
