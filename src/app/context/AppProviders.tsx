import { Outlet } from "react-router";
import { NavigationProgress } from "@/app/components/layout/NavigationProgress";
import { AuthProvider } from "./authContext";
import { NotificationProvider } from "./notificationContext";
import { ThemeProvider } from "./themeContext";

/** Root route component: providers that need the router, around every page. */
export function AppProviders() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <NavigationProgress />
          <Outlet />
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
