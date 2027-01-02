import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { useAuth } from "@/app/context/auth";
import { VITE_SIX_CODE_URL } from "@/app/lib/constant";

/** Tells signed-out visitors what the links above it will ask for. */
export function AccountNote({ className }: { className?: string }) {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) return null;

  return (
    <Typography variant="caption" as="p" className={cn("block", className)}>
      You'll need a SixCode account.
      {VITE_SIX_CODE_URL && (
        <>
          {" "}
          <a
            href={VITE_SIX_CODE_URL}
            className="rounded-sm font-medium text-brand underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            Create one
          </a>
        </>
      )}
    </Typography>
  );
}
