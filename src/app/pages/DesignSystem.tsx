import { AlertShowcase } from "@/app/components/designSystem/AlertShowcase";
import { CardShowcase } from "@/app/components/designSystem/CardShowcase";
import { ColorSwatches } from "@/app/components/designSystem/ColorSwatches";
import { ComponentShowcase } from "@/app/components/designSystem/ComponentShowcase";
import { DataTableShowcase } from "@/app/components/designSystem/DataTableShowcase";
import { TypographyScale } from "@/app/components/designSystem/TypographyScale";
import { Section } from "@/app/components/ui/section";
import { Typography } from "@/app/components/ui/typography";
import { BRAND_COLORS, SEMANTIC_COLORS } from "@/stubs/brandColors";

export function DesignSystem() {
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-10">
      <div className="space-y-3">
        <Typography variant="h1">Design system</Typography>
        <Typography variant="lead">
          The tokens and primitives every SixCode Learning screen is built from.
        </Typography>
      </div>

      <Section title="Brand colors" description="The fixed SixCode palette.">
        <ColorSwatches colors={BRAND_COLORS} />
      </Section>

      <Section
        title="Semantic colors"
        description="Theme-aware tokens — toggle the theme to see both modes."
      >
        <ColorSwatches colors={SEMANTIC_COLORS} />
      </Section>

      <Section title="Typography">
        <TypographyScale />
      </Section>

      <Section title="Components">
        <ComponentShowcase />
      </Section>

      <Section title="Cards" description="Surface containers and metric cards.">
        <CardShowcase />
      </Section>

      <Section
        title="Alerts"
        description="Persistent inline messages — use a toast for transient feedback."
      >
        <AlertShowcase />
      </Section>

      <Section
        title="Data table"
        description="Sorting, search, filters, selection and pagination. Collapses into cards below md."
      >
        <DataTableShowcase />
      </Section>
    </div>
  );
}
