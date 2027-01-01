import type { ExecutionProfileFormValues } from "@/app/lib/zod-schema";

const PROVIDER: Record<RuntimeType, ExecutionProvider> = {
  container: "judge0",
  browser: "browser",
};

/** Where a runtime runs, as authors choose it; each runtime has one provider. */
export const RUNTIME_OPTIONS: { value: RuntimeType; label: string }[] = [
  { value: "container", label: "Server (Judge0)" },
  { value: "browser", label: "Learner's browser" },
];

export const EXECUTION_MODE_OPTIONS: { value: ExecutionMode; label: string }[] =
  [
    { value: "batch", label: "Batch: input given up front" },
    { value: "interactive", label: "Interactive" },
  ];

const text = (n: number | null | undefined) => (n == null ? "" : String(n));

/** The form's starting values: the profile's own, or the backend's defaults for a new one. */
export function executionProfileFormValues(
  profile?: IExecutionProfile,
): ExecutionProfileFormValues {
  return {
    name: profile?.name ?? "",
    runtimeType: profile?.runtimeType ?? "container",
    language: profile?.language ?? "",
    languageVersion: profile?.languageVersion ?? "",
    providerLanguageKey: profile?.providerLanguageKey ?? "",
    executionMode: profile?.executionMode ?? "batch",
    entryPoint: profile?.entryPoint ?? "",
    timeLimit: text(profile?.timeLimit),
    timeout: text(profile?.timeout),
    memoryLimit: text(profile?.memoryLimit),
    cpuLimit: text(profile?.cpuLimit),
    maxOutputSize: text(profile?.maxOutputSize ?? 65_536),
    maxSourceSize: text(profile?.maxSourceSize ?? 262_144),
    maxRetries: text(profile?.maxRetries ?? 2),
  };
}

/**
 * The request body: only the fields authors manage, so commands, environment,
 * sandbox and network settings keep what the server holds (or its safe defaults).
 */
export function executionProfileBody(
  values: ExecutionProfileFormValues,
): ExecutionProfileBody {
  const browser = values.runtimeType === "browser";
  return {
    name: values.name,
    runtimeType: values.runtimeType,
    provider: PROVIDER[values.runtimeType],
    language: values.language,
    languageVersion: values.languageVersion || null,
    providerLanguageKey: browser ? null : values.providerLanguageKey,
    executionMode: values.executionMode,
    entryPoint: values.entryPoint || null,
    timeLimit: Number(values.timeLimit),
    timeout: Number(values.timeout),
    memoryLimit: Number(values.memoryLimit),
    cpuLimit: Number(values.cpuLimit),
    maxOutputSize: Number(values.maxOutputSize),
    maxSourceSize: Number(values.maxSourceSize),
    maxRetries: Number(values.maxRetries),
  };
}

/** Bytes in the largest whole unit: 65536 → "64 KB". */
export function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024 && bytes % (1024 * 1024) === 0)
    return `${bytes / (1024 * 1024)} MB`;
  if (bytes >= 1024 && bytes % 1024 === 0) return `${bytes / 1024} KB`;
  return `${bytes} bytes`;
}

/** Where a profile's code runs, in words. */
export function runtimeLabel(runtime: RuntimeType): string {
  return RUNTIME_OPTIONS.find((o) => o.value === runtime)?.label ?? runtime;
}
