import { Card } from "@/app/components/ui/card";
import { Typography } from "@/app/components/ui/typography";
import {
  EXECUTION_MODE_OPTIONS,
  formatBytes,
  runtimeLabel,
} from "@/app/lib/executionProfile";
import { languageLabel } from "@/app/lib/learning";

/** A profile's configuration as authors may see it; server-only settings are never listed. */
export function ExecutionProfileDetails({
  profile,
}: {
  profile: IExecutionProfile;
}) {
  const mode =
    EXECUTION_MODE_OPTIONS.find((o) => o.value === profile.executionMode)
      ?.label ?? profile.executionMode;
  const runtime: [string, string][] = [
    ["Runs on", runtimeLabel(profile.runtimeType)],
    ["Language", languageLabel(profile.language, profile.languageVersion)],
    ["Execution mode", mode],
    ["Entry point", profile.entryPoint ?? "Not set"],
    ...(profile.providerLanguageKey
      ? [
          ["Provider language id", profile.providerLanguageKey] as [
            string,
            string,
          ],
        ]
      : []),
    [
      "Network access",
      profile.networkAccess === "enabled" ? "Enabled" : "Disabled",
    ],
  ];
  const limits: [string, string][] = [
    ["Time limit", `${profile.timeLimit} ms`],
    ["Timeout", `${profile.timeout} ms`],
    ["Memory", `${profile.memoryLimit} MB`],
    ["CPU", `${profile.cpuLimit} millicores`],
    ["Largest output", formatBytes(profile.maxOutputSize)],
    ["Largest source", formatBytes(profile.maxSourceSize)],
    ["Retries", String(profile.maxRetries)],
  ];

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {[
        { title: "Runtime", rows: runtime },
        { title: "Limits", rows: limits },
      ].map(({ title, rows }) => (
        <Card key={title} className="space-y-3 p-5">
          <Typography variant="h3" as="h2">
            {title}
          </Typography>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            {rows.map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-mono break-all">{value}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ))}
    </div>
  );
}
