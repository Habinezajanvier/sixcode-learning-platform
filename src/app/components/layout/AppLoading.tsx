import { Spinner } from "@/app/components/ui/spinner";

/** Shown once, while the first page's code downloads. */
export function AppLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Spinner className="size-6" />
    </div>
  );
}
