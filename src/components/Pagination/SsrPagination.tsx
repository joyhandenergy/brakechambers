import React from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildPaginatedHref, type RawSearchParams } from '@/lib/pagination';

export interface SsrPaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  basePath?: string;
  queryParams?: RawSearchParams;
  buildHref?: (page: number) => string;
  itemLabel?: string;
  ariaLabel?: string;
}

type PageToken = number | 'ellipsis';

function getWindowedPageTokens(currentPage: number, totalPages: number): PageToken[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const keep = new Set<number>([1, totalPages]);

  if (currentPage <= 3) {
    for (let p = 1; p <= Math.min(4, totalPages); p++) keep.add(p);
  } else if (currentPage >= totalPages - 2) {
    for (let p = Math.max(1, totalPages - 3); p <= totalPages; p++) keep.add(p);
  } else {
    keep.add(currentPage - 1);
    keep.add(currentPage);
    keep.add(currentPage + 1);
  }

  const sorted = Array.from(keep).sort((a, b) => a - b);
  const tokens: PageToken[] = [];

  for (let i = 0; i < sorted.length; i++) {
    const num = sorted[i];
    if (i > 0) {
      const prev = sorted[i - 1];
      if (num - prev === 2) {
        tokens.push(prev + 1);
      } else if (num - prev > 2) {
        tokens.push('ellipsis');
      }
    }
    tokens.push(num);
  }

  return tokens;
}

export default function SsrPagination({
  currentPage,
  totalItems,
  pageSize,
  basePath = '/',
  queryParams,
  buildHref,
  itemLabel = 'items',
  ariaLabel,
}: SsrPaginationProps) {
  const safePageSize = Math.max(1, pageSize);
  const totalPages = Math.ceil(totalItems / safePageSize);
  if (totalPages <= 1) return null;

  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const resolveHref = (page: number) =>
    buildHref ? buildHref(page) : buildPaginatedHref(basePath, queryParams, page);

  const tokens = getWindowedPageTokens(safePage, totalPages);
  const navLabel = ariaLabel || `${itemLabel.charAt(0).toUpperCase()}${itemLabel.slice(1)} pagination`;

  return (
    <nav
      aria-label={navLabel}
      className="flex flex-col items-center gap-3 mt-12 mb-8 select-none"
    >
      <div className="flex justify-center items-center gap-2">
        {safePage > 1 ? (
          <Link
            href={resolveHref(safePage - 1)}
            rel="prev"
            aria-label={`Previous page of ${itemLabel}`}
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl border bg-white border-slate-200 text-navy-900 hover:bg-amber-50 hover:border-amber-400 hover:text-amber-700 transition-all duration-200 shadow-2xs"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            aria-label={`Previous page of ${itemLabel}`}
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl border bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </span>
        )}

        <div className="flex items-center gap-1.5 sm:gap-2">
          {tokens.map((token, idx) => {
            if (token === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${idx}`}
                  aria-hidden="true"
                  className="w-8 h-10 sm:w-9 sm:h-11 flex items-center justify-center text-slate-400 font-bold"
                >
                  &hellip;
                </span>
              );
            }

            const isActive = token === safePage;
            return (
              <Link
                key={token}
                href={resolveHref(token)}
                aria-current={isActive ? 'page' : undefined}
                aria-label={`Page ${token} of ${totalPages}`}
                className={`w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl text-xs sm:text-sm transition-all duration-200 ${
                  isActive
                    ? 'bg-amber-500 text-navy-950 font-black shadow-md shadow-amber-500/25 border-0 border-transparent scale-105'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-navy-950 hover:border-amber-400 font-bold shadow-2xs'
                }`}
              >
                {token}
              </Link>
            );
          })}
        </div>

        {safePage < totalPages ? (
          <Link
            href={resolveHref(safePage + 1)}
            rel="next"
            aria-label={`Next page of ${itemLabel}`}
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl border bg-white border-slate-200 text-navy-900 hover:bg-amber-50 hover:border-amber-400 hover:text-amber-700 transition-all duration-200 shadow-2xs"
          >
            <ChevronRight className="w-5 h-5" />
          </Link>
        ) : (
          <span
            aria-disabled="true"
            aria-label={`Next page of ${itemLabel}`}
            className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center rounded-xl border bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </span>
        )}
      </div>

      <p className="text-xs font-medium text-slate-500">
        Page <span className="font-bold text-navy-900">{safePage}</span> of{' '}
        <span className="font-bold text-navy-900">{totalPages}</span> ({totalItems} {itemLabel})
      </p>
    </nav>
  );
}
