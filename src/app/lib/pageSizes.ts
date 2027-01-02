export interface PageSizes {
  options: number[];
  initial: number;
}

/** Rows per page for tables; the backend caps a page at 100. */
export const TABLE_PAGES: PageSizes = {
  options: [10, 20, 50, 100],
  initial: 20,
};

/** Items per page for card lists, in numbers that fill their two-column grids. */
export const CARD_PAGES: PageSizes = {
  options: [12, 24, 48, 96],
  initial: 12,
};

/** The page and page size a URL asks for; anything not offered falls back to the defaults. */
export function readPage(params: URLSearchParams, sizes: PageSizes) {
  return {
    page: Math.max(1, Number.parseInt(params.get("page") ?? "", 10) || 1),
    pageSize:
      sizes.options.find((size) => String(size) === params.get("size")) ??
      sizes.initial,
  };
}

/** The URL entries for a page and page size; defaults are left out as "". */
export function pageEntries(
  { page, pageSize }: { page: number; pageSize: number },
  sizes: PageSizes,
): [string, string][] {
  return [
    ["page", page > 1 ? String(page) : ""],
    ["size", pageSize === sizes.initial ? "" : String(pageSize)],
  ];
}

/** Props for a list's page controls; absent when even the smallest page holds everything. */
export function pageControls(
  { page, pageSize }: { page: number; pageSize: number },
  sizes: PageSizes,
  total: number | undefined,
  update: (changes: { page?: number; pageSize?: number }) => void,
) {
  if (!total || total <= sizes.options[0]) return undefined;
  return {
    page,
    pageSize,
    total,
    pageSizeOptions: sizes.options,
    onPageChange: (next: number) => update({ page: next }),
    onPageSizeChange: (size: number) => update({ pageSize: size }),
  };
}
