import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router";
import { Button } from "@/app/components/ui/button";
import { LogoMark } from "@/app/components/ui/logo";
import { Typography } from "@/app/components/ui/typography";

export function NotFound() {
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16 text-center">
      <div className="relative flex size-52 items-center justify-center sm:size-64">
        <div
          className="absolute inset-0 rounded-full border border-dashed border-border"
          aria-hidden
        />
        <div
          className="absolute inset-7 rounded-full border border-dashed border-border/60"
          aria-hidden
        />
        <div
          className="absolute inset-14 rounded-full bg-brand-mint/15"
          aria-hidden
        />
        <LogoMark className="absolute top-0 left-1/2 size-8 -translate-x-1/2 -translate-y-1/2" />
        <Typography
          variant="display"
          className="relative text-7xl text-brand sm:text-8xl"
        >
          404
        </Typography>
      </div>

      <Typography variant="h2" className="mt-8">
        This page took a wrong turn
      </Typography>
      <Typography variant="lead" className="mt-3 max-w-md">
        We couldn&apos;t find anything at this address. It may have been moved,
        renamed, or it never existed.
      </Typography>
      <Typography variant="code" className="mt-4 break-all">
        {pathname}
      </Typography>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button variant="neutral" size="lg" onClick={() => navigate(-1)}>
          <ArrowLeft />
          Go back
        </Button>
        <Button size="lg" asChild>
          <Link to="/">Back to home</Link>
        </Button>
      </div>
    </div>
  );
}
