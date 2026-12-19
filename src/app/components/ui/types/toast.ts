export type ToastVariant = "success" | "error" | "info" | "warning";

export interface ToastContent {
  title?: string;
  description?: string;
  /** Bottom row label — rendered as a link when `link` is set. */
  footer?: string;
  /** Href for `footer`; ignored when no footer is given. */
  link?: string;
}

export interface ToastProps extends ToastContent {
  variant?: ToastVariant;
  /** Renders the dismiss control when provided; the caller closes the toast. */
  onDismiss?: () => void;
}
