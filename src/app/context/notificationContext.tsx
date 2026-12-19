import { createContext, useCallback, useContext, useEffect } from "react";
import { toast } from "sonner";
import { Toast } from "@/app/components/ui/toast";
import type {
  ToastContent,
  ToastVariant,
} from "@/app/components/ui/types/toast";

interface NotificationContextValue {
  /** A plain string is shown as the toast title; pass an object for a description, footer or link. */
  notify: (content: string | ToastContent, type?: ToastVariant) => void;
}

const NotificationContext = createContext<NotificationContextValue | null>(
  null,
);

export function NotificationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const notify = useCallback(
    (content: string | ToastContent, type: ToastVariant = "info") => {
      const body = typeof content === "string" ? { title: content } : content;

      toast.custom(
        (id) => (
          <Toast variant={type} {...body} onDismiss={() => toast.dismiss(id)} />
        ),
        { duration: type === "error" ? 6000 : 4000 },
      );
    },
    [],
  );

  // Failures normalised by axios.ts reach the user here rather than at each call site.
  useEffect(() => {
    const handler = (e: Event) => {
      const { code, message } = (e as CustomEvent<AppError>).detail;
      notify({ title: code, description: message }, "error");
    };

    window.addEventListener("api:error", handler);
    return () => window.removeEventListener("api:error", handler);
  }, [notify]);

  return (
    <NotificationContext.Provider value={{ notify }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const ctx = useContext(NotificationContext);
  if (!ctx)
    throw new Error(
      "useNotification must be used inside <NotificationProvider>",
    );
  return ctx;
}
