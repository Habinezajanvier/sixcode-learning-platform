import {
  Typography,
  type TypographyVariant,
} from "@/app/components/ui/typography";

const SAMPLES: { variant: TypographyVariant; text: string }[] = [
  { variant: "display", text: "Display — System UI" },
  { variant: "h1", text: "Heading 1 — System UI" },
  { variant: "h2", text: "Heading 2 — System UI" },
  { variant: "h3", text: "Heading 3 — Inter" },
  { variant: "h4", text: "Heading 4 — Inter" },
  { variant: "lead", text: "Lead paragraph for introductions." },
  { variant: "p", text: "Body text for lessons and descriptions." },
  { variant: "small", text: "Small text for secondary details." },
  { variant: "caption", text: "Caption text for metadata." },
  { variant: "overline", text: "Overline label" },
  { variant: "code", text: "const track = 'frontend';" },
  { variant: "mono", text: "Geist Mono for technical data" },
];

export function TypographyScale() {
  return (
    <div className="space-y-5">
      {SAMPLES.map(({ variant, text }) => (
        <div
          key={variant}
          className="grid items-baseline gap-2 sm:grid-cols-[120px_1fr]"
        >
          <Typography variant="mono" className="text-xs text-muted-foreground">
            {variant}
          </Typography>
          <Typography variant={variant}>{text}</Typography>
        </div>
      ))}
    </div>
  );
}
