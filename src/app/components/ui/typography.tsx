import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const typographyVariants = cva("", {
  variants: {
    variant: {
      display:
        "font-display text-6xl leading-none font-semibold tracking-tight text-foreground",
      h1: "font-display text-5xl leading-tight font-semibold tracking-tight text-foreground",
      h2: "font-display text-4xl leading-snug font-semibold tracking-tight text-foreground",

      h3: "text-2xl leading-snug font-semibold text-foreground",
      h4: "text-xl leading-snug font-medium text-foreground",
      lead: "text-lg leading-relaxed font-normal text-muted-foreground",
      p: "text-base leading-7 font-normal text-foreground",
      small: "text-sm leading-6 font-normal text-foreground",
      caption: "text-xs leading-5 font-normal text-muted-foreground",
      label: "text-sm leading-5 font-medium text-foreground",
      overline:
        "text-xs font-semibold tracking-widest text-muted-foreground uppercase",

      code: "rounded bg-muted px-1.5 py-0.5 [font-family:var(--font-mono)] text-sm leading-6 font-medium text-foreground",
      mono: "[font-family:var(--font-mono)] text-sm leading-6 font-normal text-foreground",
    },
  },
  defaultVariants: {
    variant: "p",
  },
});

const defaultElement: Record<
  NonNullable<VariantProps<typeof typographyVariants>["variant"]>,
  keyof React.JSX.IntrinsicElements
> = {
  display: "h1",
  h1: "h1",
  h2: "h2",
  h3: "h3",
  h4: "h4",
  lead: "p",
  p: "p",
  small: "p",
  caption: "span",
  label: "span",
  overline: "span",
  code: "code",
  mono: "span",
};

type TypographyVariant = NonNullable<
  VariantProps<typeof typographyVariants>["variant"]
>;

type TypographyProps<T extends keyof React.JSX.IntrinsicElements = "p"> =
  React.ComponentPropsWithoutRef<T> & {
    variant?: TypographyVariant;
    as?: T;
  };

function Typography<T extends keyof React.JSX.IntrinsicElements = "p">({
  variant = "p",
  as,
  className,
  ...props
}: TypographyProps<T>) {
  const Tag = (as ?? defaultElement[variant]) as React.ElementType;

  return (
    <Tag
      className={cn(typographyVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Typography, typographyVariants, type TypographyVariant };
