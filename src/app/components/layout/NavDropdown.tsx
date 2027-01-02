import { useId } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { Link } from "react-router";
import { tabStyles } from "@/app/components/ui/tab-styles";
import { Typography } from "@/app/components/ui/typography";
import { cn } from "@/app/components/ui/utils";
import { useHoverDisclosure } from "@/app/hooks/disclosure.hooks";

interface NavDropdownProps {
  label: string;
  links: {
    to: string;
    label: string;
    description: string;
    icon: LucideIcon;
  }[];
}

/** A navigation item that discloses a panel of links; plain links, not a `menu`. */
export function NavDropdown({ label, links }: NavDropdownProps) {
  const panelId = useId();
  const { open, close, rootRef, rootProps, triggerRef, triggerProps } =
    useHoverDisclosure();

  return (
    <div ref={rootRef} className="relative flex" {...rootProps}>
      <button
        ref={triggerRef}
        type="button"
        aria-controls={panelId}
        className={cn(
          tabStyles(),
          "before:inset-y-5 aria-expanded:text-foreground aria-expanded:before:bg-muted",
        )}
        {...triggerProps}
      >
        {label}
        <ChevronDown
          aria-hidden
          className={cn(
            "transition-transform duration-200 motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
      {/* Stays mounted so closing can fade; `invisible` takes its links out of the tab order. */}
      <div
        id={panelId}
        data-state={open ? "open" : "closed"}
        className={cn(
          "absolute top-full left-0 w-80 -translate-y-1 transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none",
          open ? "visible translate-y-0" : "invisible opacity-0",
        )}
      >
        <ul className="rounded-xl border bg-popover p-2 text-popover-foreground shadow-lg">
          {links.map(({ to, label: title, description, icon: Icon }) => (
            <li key={to}>
              <Link
                to={to}
                onClick={close}
                className="group flex gap-3 rounded-lg p-3 transition-colors outline-none hover:bg-accent focus-visible:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Icon
                  aria-hidden
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-brand"
                />
                <span>
                  <Typography variant="label" className="block">
                    {title}
                  </Typography>
                  <Typography variant="caption" className="mt-0.5 block">
                    {description}
                  </Typography>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
