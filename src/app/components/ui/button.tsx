import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

// Filled variants grey out when disabled rather than fading, so a blocked submit
// never reads as a dimmed-but-live primary action.
// `not-disabled`, not `enabled`: `:enabled` never matches the links rendered through `asChild`.
const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[120px] text-sm font-medium whitespace-nowrap transition-colors duration-200 ease-in-out outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary font-semibold text-primary-foreground not-disabled:hover:bg-brand-mint-dark not-disabled:active:bg-brand-mint-deep disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100",
        ink: "bg-foreground font-semibold text-background not-disabled:hover:bg-foreground/85 not-disabled:active:bg-foreground/75 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100",
        destructive:
          "bg-destructive text-white not-disabled:hover:bg-destructive/90 focus-visible:ring-destructive/20 not-disabled:active:bg-destructive/80 disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100",
        outline:
          "border border-brand bg-transparent text-brand not-disabled:hover:bg-primary not-disabled:hover:text-primary-foreground not-disabled:active:bg-brand-mint-dark",
        neutral:
          "border border-border bg-transparent text-foreground not-disabled:hover:bg-muted not-disabled:active:bg-foreground/15",
        secondary:
          "bg-secondary text-secondary-foreground not-disabled:hover:bg-secondary/80 not-disabled:active:bg-secondary/65",
        ghost:
          "not-disabled:hover:bg-accent not-disabled:hover:text-accent-foreground not-disabled:active:bg-accent/70",
        link: "text-brand underline-offset-4 not-disabled:hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 gap-1.5 rounded-xl px-3 has-[>svg]:px-2.5",
        lg: "h-11 px-6 has-[>svg]:px-4",
        icon: "size-9 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
