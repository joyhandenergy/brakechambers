import React from 'react';
import Link from 'next/link';
import { buildPaginatedHref, type RawSearchParams } from '@/lib/pagination';

export type BlogCategory =
  | 'All'
  | 'Technical Guides'
  | 'How-To & Repair'
  | 'Buying & Sourcing'
  | 'Fleet Management'
  | 'Industry & Compliance';

export interface CategoryTabConfig {
  id: BlogCategory;
  label: string;
  slug: string;
}

export const BLOG_CATEGORIES: CategoryTabConfig[] = [
  { id: 'All', label: 'All', slug: 'all' },
  { id: 'Technical Guides', label: 'Technical Guides', slug: 'technical-guides' },
  { id: 'How-To & Repair', label: 'How-To & Repair', slug: 'how-to-and-repair' },
  { id: 'Buying & Sourcing', label: 'Buying & Sourcing', slug: 'buying-and-sourcing' },
  { id: 'Fleet Management', label: 'Fleet Management', slug: 'fleet-management' },
  { id: 'Industry & Compliance', label: 'Industry & Compliance', slug: 'industry-and-compliance' },
];

export function getCategoryColor(_category?: string): string {
  return '#F59E0B';
}

interface BlogTabsProps {
  activeCategory: BlogCategory;
  postCounts?: Record<string, number>;
  queryParams?: RawSearchParams;
}

export default function BlogTabs({
  activeCategory,
  postCounts,
  queryParams,
}: BlogTabsProps) {
  return (
    <div className="w-full">
      <nav
        aria-label="Blog categories"
        className="grid grid-cols-2 gap-2 w-full sm:flex sm:flex-wrap sm:items-center sm:justify-center sm:gap-2 md:gap-2.5 lg:gap-3 py-0.5"
      >
        {BLOG_CATEGORIES.map((tab) => {
          const isActive = activeCategory === tab.id;
          const count = postCounts ? postCounts[tab.id] : undefined;
          const nextParams: RawSearchParams = { ...queryParams };
          if (tab.slug === 'all') {
            delete nextParams.tab;
          } else {
            nextParams.tab = tab.slug;
          }
          const href = buildPaginatedHref('/blog', nextParams, 1);

          return (
            <Link
              key={tab.id}
              href={href}
              aria-current={isActive ? 'page' : undefined}
              title={tab.label}
              className={`inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3.5 md:px-4 lg:px-5 py-2.5 sm:py-2 md:py-2.5 rounded-xl sm:rounded-full text-xs sm:text-[13px] md:text-sm lg:text-[14.5px] w-full sm:w-auto sm:shrink-0 transition-all duration-200 select-none text-center ${
                isActive
                  ? 'bg-amber-500 text-navy-950 font-black shadow-md shadow-amber-500/25 border border-amber-500 scale-[1.01]'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-amber-400 hover:text-navy-950 hover:bg-amber-50/40 font-bold shadow-2xs'
              }`}
            >
              <span className="whitespace-normal sm:whitespace-nowrap">{tab.label}</span>

              {typeof count === 'number' && (
                <span
                  className={`text-[11px] sm:text-xs font-bold shrink-0 transition-colors ${
                    isActive ? 'text-navy-950/85 font-black' : 'text-slate-400'
                  }`}
                >
                  ({count})
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
