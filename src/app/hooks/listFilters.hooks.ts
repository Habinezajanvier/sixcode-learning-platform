import { useSearchParams } from "react-router";
import {
  pageControls,
  pageEntries,
  readPage,
  type PageSizes,
} from "@/app/lib/pageSizes";
import { useDebouncedValue } from "./debounce.hooks";

type Choices = Record<string, readonly string[]>;
type Chosen<C extends Choices> = { [K in keyof C]: C[K][number] | "" };
type Changes<C extends Choices> = Partial<
  Chosen<C> & { search: string; page: number; pageSize: number }
>;

/**
 * A list's search, filters, page and page size, kept in the URL so they survive a
 * refresh or opening an item. `choices` names each filter with the values it accepts;
 * others in the URL are ignored. Changing anything but the page returns to the first.
 */
export function useListFilters<C extends Choices>(
  choices: C,
  sizes: PageSizes,
) {
  const [params, setParams] = useSearchParams();
  const names = Object.keys(choices);
  const search = params.get("q") ?? "";
  const position = readPage(params, sizes);
  const chosen = Object.fromEntries(
    names.map((name) => [
      name,
      choices[name].find((value) => value === params.get(name)) ?? "",
    ]),
  );
  const term = useDebouncedValue(search.trim());

  const update = (changes: Changes<C>) => {
    const next = { search, ...chosen, ...position, page: 1, ...changes };
    const entries: [string, string][] = [
      ["q", next.search],
      ...names.map((name): [string, string] => [
        name,
        (next as Record<string, unknown>)[name] as string,
      ]),
      ...pageEntries(next, sizes),
    ];
    // Typing replaces the history entry; each other change gets its own.
    setParams(new URLSearchParams(entries.filter(([, value]) => value)), {
      replace: "search" in changes,
    });
  };

  return {
    search,
    filters: chosen as Chosen<C>,
    /** The list query's shared part: page, limit and the settled search term. */
    query: {
      page: position.page,
      limit: position.pageSize,
      ...(term && { search: term }),
    },
    isFiltered: !!term || Object.values(chosen).some(Boolean),
    update,
    /** Clears the search and filters, keeping the page size. */
    clear: () =>
      update({
        search: "",
        ...Object.fromEntries(names.map((name) => [name, ""])),
      } as Changes<C>),
    pagination: (total: number | undefined) =>
      pageControls(position, sizes, total, update as (c: object) => void),
  };
}
