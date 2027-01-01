interface ContestSettingsGroupProps {
  title: string;
  children: React.ReactNode;
}

/** One titled group in the contest form's sidebar, ruled off from the one above. */
export function ContestSettingsGroup({
  title,
  children,
}: ContestSettingsGroupProps) {
  return (
    <div className="border-t pt-6 first:border-t-0 first:pt-0">
      <fieldset className="min-w-0">
        <legend className="mb-4 text-sm font-semibold text-muted-foreground">
          {title}
        </legend>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
          {children}
        </div>
      </fieldset>
    </div>
  );
}
