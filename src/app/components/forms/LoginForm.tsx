import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLogin } from "@/app/hooks/auth.hooks";
import { loginSchema, type LoginFormValues } from "@/app/lib/zod-schema";
import { Button } from "@/app/components/ui/button";
import { Input, PasswordInput } from "@/app/components/ui/input";
import { FormField } from "@/app/components/ui/label";
import { Spinner } from "@/app/components/ui/spinner";

interface LoginFormProps {
  onSuccess?: (user: IUser) => void;
}

export function LoginForm({ onSuccess }: LoginFormProps) {
  const { mutate, isPending } = useLogin(onSuccess);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => mutate(values))}
      className="flex flex-col gap-5"
    >
      <FormField
        id="email"
        label="Email address"
        required
        error={errors.email?.message}
      >
        <Input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={!!errors.email}
          {...register("email")}
        />
      </FormField>

      <FormField
        id="password"
        label="Password"
        required
        error={errors.password?.message}
      >
        <PasswordInput
          id="password"
          autoComplete="current-password"
          placeholder="••••••••"
          aria-invalid={!!errors.password}
          {...register("password")}
        />
      </FormField>

      <Button
        type="submit"
        variant="ink"
        size="lg"
        disabled={isPending}
        aria-busy={isPending}
        className="mt-1 w-full"
      >
        {isPending && <Spinner decorative className="text-current" />}
        Sign in
      </Button>
    </form>
  );
}
