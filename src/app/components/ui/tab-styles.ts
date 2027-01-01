import { cva } from "class-variance-authority";

/**
 * The row tabs sit in. It draws the line under them, unless it is `inBar`: a
 * toolbar that has its own bottom border, which the tabs then sit on.
 */
export const tabListStyles = cva(
  "no-scrollbar flex min-w-0 items-stretch overflow-x-auto",
  {
    variants: {
      look: {
        underline: "gap-2",
        boxed: "grow",
      },
      inBar: {
        true: "-mb-px self-stretch",
        false: "shadow-[inset_0_-1px_0_var(--border)]",
      },
    },
    compoundVariants: [{ look: "underline", inBar: false, class: "w-full" }],
    defaultVariants: { look: "underline", inBar: false },
  },
);

/**
 * One tab, for `Tabs`, hand-built tablists and links between pages alike:
 * underlined, or `boxed` when the tabs head a bordered box and open into it.
 */
export const tabStyles = cva(
  "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors outline-none before:absolute before:inset-x-0 before:inset-y-1.5 before:-z-10 before:rounded-md before:transition-colors hover:text-foreground not-data-pointer:focus-visible:underline not-data-pointer:focus-visible:underline-offset-4 not-data-pointer:focus-visible:before:bg-foreground/10 disabled:pointer-events-none disabled:opacity-50 tab-active:text-foreground [&_svg]:shrink-0 [&_svg]:text-muted-foreground [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      look: {
        underline:
          "min-h-11 px-2.5 after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 hover:before:bg-muted tab-active:font-semibold tab-active:after:bg-brand",
        boxed:
          "min-h-10 border-x border-transparent px-4 first:border-l-0 tab-active:rounded-t-md tab-active:border-border tab-active:bg-card",
      },
    },
    defaultVariants: { look: "underline" },
  },
);
