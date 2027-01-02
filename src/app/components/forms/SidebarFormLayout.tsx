interface SidebarFormLayoutProps {
  /** The writing: title and long text. */
  children: React.ReactNode;
  /** The settings, in `SettingsGroup`s. */
  sidebar: React.ReactNode;
  actions?: React.ReactNode;
}

/**
 * A page-wide form: writing on the left with its actions below, settings on the
 * right. Below `lg` it is one column, with the actions after the settings.
 */
export function SidebarFormLayout({
  children,
  sidebar,
  actions,
}: SidebarFormLayoutProps) {
  return (
    <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr]">
      <div className="flex min-w-0 flex-col gap-6 **:data-[slot=label]:text-base **:data-[slot=label]:font-semibold">
        {children}
      </div>
      <div className="min-w-0 space-y-6 max-lg:border-t max-lg:pt-6 lg:row-span-2">
        {sidebar}
      </div>
      {actions}
    </div>
  );
}
