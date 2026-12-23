import { Navigate, useLocation, type Location } from "react-router";
import { AuthShowcase } from "@/app/components/auth/AuthShowcase";
import { LoginForm } from "@/app/components/forms/LoginForm";
import { HomeLogoLink } from "@/app/components/layout/HomeLogoLink";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { Typography } from "@/app/components/ui/typography";
import { useAuth } from "@/app/context/authContext";
import { learnPaths } from "@/app/lib/learning";

export function Login() {
  const location = useLocation();
  const { isAuthenticated } = useAuth();

  const from = (location.state as { from?: Location } | null)?.from;
  const redirectTo = from
    ? `${from.pathname}${from.search}${from.hash}`
    : learnPaths.dashboard();

  if (isAuthenticated) return <Navigate to={redirectTo} replace />;

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <AuthShowcase />

      <main className="relative flex items-center justify-center px-6 py-20 sm:px-10">
        <div className="absolute top-5 right-5">
          <ThemeToggle />
        </div>

        <div className="w-full max-w-lg">
          <HomeLogoLink />
          <Typography variant="h3" as="h1" className="mt-6 font-display">
            Welcome back
          </Typography>
          <Typography variant="small" className="mt-2 text-muted-foreground">
            Sign in with your SixCode account to continue learning.
          </Typography>

          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
      </main>
    </div>
  );
}
