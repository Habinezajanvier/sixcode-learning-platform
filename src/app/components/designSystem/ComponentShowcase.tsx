import { ArrowRight } from "lucide-react";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Input, PasswordInput } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Progress } from "@/app/components/ui/progress";
import { Skeleton } from "@/app/components/ui/skeleton";
import { Spinner } from "@/app/components/ui/spinner";
import type { ToastVariant } from "@/app/components/ui/types/toast";
import { useNotification } from "@/app/context/notificationContext";

const BUTTON_VARIANTS = [
  "default",
  "ink",
  "outline",
  "neutral",
  "secondary",
  "ghost",
  "destructive",
  "link",
] as const;

const BADGE_VARIANTS = [
  "default",
  "ink",
  "secondary",
  "outline",
  "destructive",
] as const;

const TOAST_VARIANTS: ToastVariant[] = ["success", "error", "info", "warning"];

export function ComponentShowcase() {
  const { notify } = useNotification();

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-center gap-3">
        {BUTTON_VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} className="capitalize">
            {variant}
          </Button>
        ))}
        <Button size="lg">
          Continue <ArrowRight />
        </Button>
        <Button disabled>Disabled</Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {BADGE_VARIANTS.map((variant) => (
          <Badge key={variant} variant={variant} className="capitalize">
            {variant}
          </Badge>
        ))}
      </div>

      <div className="grid max-w-2xl gap-5 sm:grid-cols-2">
        <FormField
          id="ds-name"
          label="Full name"
          hint="As it appears on your certificate."
        >
          <Input id="ds-name" placeholder="Jane Doe" />
        </FormField>
        <FormField
          id="ds-password"
          label="Password"
          error="Password must be at least 8 characters"
        >
          <PasswordInput id="ds-password" aria-invalid />
        </FormField>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {TOAST_VARIANTS.map((variant) => (
          <Button
            key={variant}
            variant="neutral"
            size="sm"
            className="capitalize"
            onClick={() =>
              notify(
                {
                  title: `${variant} toast`,
                  description: "This is how feedback looks.",
                },
                variant,
              )
            }
          >
            {variant} toast
          </Button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <Spinner />
        <Skeleton className="h-4 w-48" />
        <Skeleton className="size-10 rounded-full" />
      </div>

      <div className="grid max-w-md gap-3">
        {[0, 40, 100].map((value) => (
          <Progress key={value} value={value} label={`${value}% complete`} />
        ))}
      </div>
    </div>
  );
}
