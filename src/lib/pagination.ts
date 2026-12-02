export type RawSearchParams = Record<string, string | string[] | undefined>;

export const PRODUCT_PAGE_SIZE = 20;
export const BLOG_PAGE_SIZE = 6;

export interface PaginatedResult<T> {
  items: T[];
  currentPage: number;
  totalItems: number;
  totalPages: number;
  pageSize: number;
  startIndex: number;
}

/**
 * Extract the first string value from a Next.js searchParams entry.
 */
export function getSingleParam(val: string | string[] | undefined): string | undefined {
  if (typeof val === 'string') return val;
  if (Array.isArray(val) && val.length > 0) return val[0];
  return undefined;
}

/**
 * Parse requested page number from searchParams, defaulting to 1.
 */
export function parsePageParam(searchParams?: RawSearchParams): number {
  const raw = getSingleParam(searchParams?.page);
  if (!raw) return 1;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed >= 1 ? parsed : 1;
}

/**
 * Clamp requested page between 1 and totalPages and return exact SSR slice.
 */
export function paginateItems<T>(
  items: T[],
  requestedPage: number,
  pageSize: number
): PaginatedResult<T> {
  const safeSize = Math.max(1, pageSize);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safeSize));
  const currentPage = Math.min(Math.max(1, requestedPage), totalPages);
  const startIndex = (currentPage - 1) * safeSize;

  return {
    items: items.slice(startIndex, startIndex + safeSize),
    currentPage,
    totalItems,
    totalPages,
    pageSize: safeSize,
    startIndex,
  };
}

/**
 * Build serialized query string preserving active filters/search while omitting ?page=1.
 */
export function buildQueryString(
  queryParams: RawSearchParams | undefined,
  page: number
): string {
  const params = new URLSearchParams();

  if (queryParams) {
    const keys = Object.keys(queryParams).sort();
    for (const key of keys) {
      if (key === 'page' || key === '_rsc') continue;
      const val = queryParams[key];
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if (trimmed) params.append(key, trimmed);
      } else if (Array.isArray(val)) {
        for (const entry of val) {
          const trimmed = typeof entry === 'string' ? entry.trim() : '';
          if (trimmed) params.append(key, trimmed);
        }
      }
    }
  }

  if (page > 1) {
    params.set('page', String(page));
  }

  return params.toString();
}

/**
 * Build a clean href for pagination links, omitting ?page=1 for canonical page 1 URLs.
 */
export function buildPaginatedHref(
  basePath: string,
  queryParams: RawSearchParams | undefined,
  page: number
): string {
  const normalizedBase = basePath === '/' ? '/' : (basePath.startsWith('/') ? basePath : `/${basePath}`);
  const query = buildQueryString(queryParams, page);
  return query ? `${normalizedBase}?${query}` : normalizedBase;
}
