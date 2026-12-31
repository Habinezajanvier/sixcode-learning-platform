import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Spinner } from "@/app/components/ui/spinner";
import {
  inviteCodeSchema,
  type InviteCodeFormValues,
} from "@/app/lib/zod-schema";

interface InviteCodeFormProps {
  onSubmit: (code: string) => void;
  isPending: boolean;
  /** Why the backend didn't accept the last code, shown on the field. */
  error?: string;
}

export function InviteCodeForm({
  onSubmit,
  isPending,
  error,
}: InviteCodeFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<InviteCodeFormValues>({
    resolver: zodResolver(inviteCodeSchema),
    defaultValues: { code: "" },
  });
  const message = errors.code?.message ?? error;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(({ code }) => onSubmit(code))}
      className="flex flex-col gap-4"
    >
      <FormField id="invite-code" label="Invite code" required error={message}>
        <Input
          id="invite-code"
          autoComplete="off"
          spellCheck={false}
          className="font-mono"
          aria-invalid={!!message}
          {...register("code")}
        />
      </FormField>
      <Button
        type="submit"
        variant="ink"
        disabled={isPending}
        aria-busy={isPending}
      >
        {isPending && <Spinner decorative className="text-current" />}
        Find contest
      </Button>
    </form>
  );
}
