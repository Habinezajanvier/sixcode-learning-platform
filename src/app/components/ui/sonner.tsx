import { Toaster as Sonner, type ToasterProps } from "sonner";

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      className="toaster group print:hidden"
      style={{ "--width": "400px" } as React.CSSProperties}
      {...props}
    />
  );
}

export { Toaster };
