import { Navigate, useNavigate } from "react-router";
import { LoginForm } from "@/app/components/forms/LoginForm";
import { HomeLogoLink } from "@/app/components/layout/HomeLogoLink";
import { ThemeToggle } from "@/app/components/layout/ThemeToggle";
import { Card, CardContent } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import { useAuth } from "@/app/context/authContext";

export function Login() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  if (isAuthenticated) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between px-4 py-5 sm:px-10">
        <HomeLogoLink />
        <ThemeToggle />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <Card className="w-full max-w-md py-8">
          <CardContent className="space-y-8 px-8">
            <div className="space-y-2 text-center">
              <Typography variant="h2">Welcome back</Typography>
              <Typography variant="small" className="text-muted-foreground">
                Sign in to continue learning.
              </Typography>
            </div>
            <LoginForm onSuccess={() => navigate("/", { replace: true })} />
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
