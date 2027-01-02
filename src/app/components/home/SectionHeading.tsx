import { Typography } from "@/app/components/ui/typography";

interface SectionHeadingProps {
  /** Names the section through its `aria-labelledby`. */
  id: string;
  title: string;
  children: React.ReactNode;
}

export function SectionHeading({ id, title, children }: SectionHeadingProps) {
  return (
    <div data-no-trail className="max-w-2xl">
      <Typography
        variant="h2"
        id={id}
        className="text-3xl leading-tight text-balance sm:text-4xl sm:leading-tight"
      >
        {title}
      </Typography>
      <Typography variant="lead" className="mt-4 text-pretty">
        {children}
      </Typography>
    </div>
  );
}
