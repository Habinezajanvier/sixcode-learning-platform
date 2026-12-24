import { Outlet, ScrollRestoration } from "react-router";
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
          {/* New pages open at the top; back and forward return to where the learner was. */}
          <ScrollRestoration />
          <Outlet />
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}
