import { AlertShowcase } from "@/app/components/designSystem/AlertShowcase";
import { CardShowcase } from "@/app/components/designSystem/CardShowcase";
import { CodeEditorShowcase } from "@/app/components/designSystem/CodeEditorShowcase";
import { ColorSwatches } from "@/app/components/designSystem/ColorSwatches";
import { ComponentShowcase } from "@/app/components/designSystem/ComponentShowcase";
import { DataTableShowcase } from "@/app/components/designSystem/DataTableShowcase";
import { DialogShowcase } from "@/app/components/designSystem/DialogShowcase";
import { FeedbackShowcase } from "@/app/components/designSystem/FeedbackShowcase";
import { FormControlsShowcase } from "@/app/components/designSystem/FormControlsShowcase";
import { NavigationShowcase } from "@/app/components/designSystem/NavigationShowcase";
import { ResizeHandleShowcase } from "@/app/components/designSystem/ResizeHandleShowcase";
import { RevealShowcase } from "@/app/components/designSystem/RevealShowcase";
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

      <Section
        title="Reveal"
        description="Content that fades in once as it enters the viewport; static with reduced motion."
      >
        <RevealShowcase />
      </Section>

      <Section
        title="Form controls"
        description="Native elements styled to match Input, so react-hook-form's register works unchanged."
      >
        <FormControlsShowcase />
      </Section>

      <Section
        title="Navigation and status"
        description="Breadcrumbs, tabs and status badges. Status tones carry meaning; the label always says it in words."
      >
        <NavigationShowcase />
      </Section>

      <Section
        title="Dialogs"
        description="Focus-trapped modals. Confirm dialogs open on Cancel and stay busy while an async action runs."
      >
        <DialogShowcase />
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
        title="Loading, empty and error states"
        description="Every screen that fetches data renders one of these in place of its content."
      >
        <FeedbackShowcase />
      </Section>

      <Section
        title="Data table"
        description="Sorting, search, filters, selection and pagination. Collapses into cards below md."
      >
        <DataTableShowcase />
      </Section>

      <Section
        title="Code editor"
        description="Monaco, themed from the design tokens and loaded on demand. Edits persist per file tab."
      >
        <CodeEditorShowcase />
      </Section>

      <Section
        title="Resize handle"
        description="A separator between panels. Drag it, or focus it and use the arrow keys; Shift takes bigger steps."
      >
        <ResizeHandleShowcase />
      </Section>
    </div>
  );
}
