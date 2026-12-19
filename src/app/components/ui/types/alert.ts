export type AlertVariant = "info" | "success" | "warning" | "error";

export interface AlertProps extends Omit<React.ComponentProps<"div">, "title"> {
  variant?: AlertVariant;
  /** Lead line above the body. */
  title?: string;
  /** Trailing slot for a call to action, such as a button. */
  action?: React.ReactNode;
  /** Renders a dismiss control when provided; the caller owns the hidden state. */
  onDismiss?: () => void;
}
