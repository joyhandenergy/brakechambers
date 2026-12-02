import React from 'react';
import Link from 'next/link';
import SectionHeader from '@/components/ui/SectionHeader';
import PageHeader from '@/components/layout/PageHeader';
import BlogCard from '@/components/ui/BlogCard';
import BlogTabs, { BLOG_CATEGORIES, type BlogCategory } from '@/components/ui/BlogTabs';
import TrendingModelsMarquee from '@/components/ui/TrendingModelsMarquee';
import { Newspaper } from 'lucide-react';
import type { BlogPost } from '@/types';
import type { RawSearchParams } from '@/lib/pagination';

interface BlogClientProps {
  blogPosts: BlogPost[];
  totalItems: number;
  currentPage: number;
  pageSize: number;
  startIndex: number;
  activeCategory: BlogCategory;
  activeQuery?: string;
  postCounts: Record<string, number>;
  queryParams?: RawSearchParams;
  pagination?: React.ReactNode;
}

export default function BlogClient({
  blogPosts,
  totalItems,
  startIndex,
  activeCategory,
  activeQuery = '',
  postCounts,
  queryParams,
  pagination,
}: BlogClientProps) {
  const rangeStart = totalItems > 0 ? startIndex + 1 : 0;
  const rangeEnd = Math.min(startIndex + blogPosts.length, totalItems);
  const activeTabSlug = BLOG_CATEGORIES.find((c) => c.id === activeCategory)?.slug;

  return (
    <article className="min-h-screen bg-slate-50 font-sans overflow-x-clip pb-0">
      <PageHeader
        badge="Brake Chamber Insights"
        badgeIcon={Newspaper}
        title="Brake Chamber Blog: Technical Guides, Industry News & Updates"
        description="Technical bulletins, installation guides, cross-reference updates, and industry insights from BRC Brake Chambers. Written for fleet managers, technicians, and distributors who spec, install, and purchase commercial brake chambers."
        imageSrc="/images/pageheaders/brc_blog.jpg"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Blog' },
        ]}
      />

      <div className="relative z-20 -mt-8 md:-mt-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl pb-16 relative z-10">
          {/* Category Tabs & Search Container */}
          <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 p-3.5 sm:p-5 md:p-6 lg:p-7 mb-10 sm:mb-14 w-full mx-auto">
            <BlogTabs
              activeCategory={activeCategory}
              postCounts={postCounts}
              queryParams={queryParams}
            />

            {/* Status bar & SSR GET search */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-xs sm:text-sm text-slate-500 pt-4 mt-4 border-t border-slate-100 px-1 sm:px-2">
              <div className="flex items-center gap-3 flex-wrap">
                <span>
                  Showing{' '}
                  <strong className="text-navy-900 font-bold">
                    {totalItems > 0 ? `${rangeStart} to ${rangeEnd}` : 0}
                  </strong>{' '}
                  of <strong className="text-navy-900 font-bold">{totalItems}</strong>{' '}
                  {totalItems === 1 ? 'article' : 'articles'}
                  {activeCategory !== 'All' ? (
                    <span>
                      {' '}
                      in <strong className="text-navy-900 font-bold">{activeCategory}</strong>
                    </span>
                  ) : (
                    ' across all categories'
                  )}
                </span>
                {(activeCategory !== 'All' || activeQuery) && (
                  <Link
                    href="/blog"
                    className="text-amber-600 hover:text-amber-700 font-bold hover:underline shrink-0 text-xs sm:text-sm"
                  >
                    Show All
                  </Link>
                )}
              </div>

              <form action="/blog" method="GET" className="flex items-center gap-2 w-full md:w-72">
                {activeTabSlug && activeTabSlug !== 'all' && (
                  <input type="hidden" name="tab" value={activeTabSlug} />
                )}
                <input
                  type="search"
                  name="q"
                  defaultValue={activeQuery}
                  placeholder="Search articles..."
                  aria-label="Search blog articles"
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-navy-950 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="submit"
                  className="bg-navy-900 hover:bg-amber-500 hover:text-navy-950 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer shrink-0"
                >
                  Search
                </button>
              </form>
            </div>
          </div>

          <div id="blog-cards-start" className="relative -top-4 scroll-mt-48 lg:scroll-mt-60" />

          {/* SSR Equal-Height Blog Grid */}
          <div id="blog-grid" className="scroll-mt-48 lg:scroll-mt-60">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
              {blogPosts.map((post) => (
                <BlogCard key={post.slug} post={post} />
              ))}
            </div>
          </div>

          {/* Pure Server Component SSR Pagination */}
          {pagination}

          {totalItems === 0 && (
            <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 my-8 shadow-sm">
              <p className="text-navy-900 font-bold text-lg mb-2">
                No articles found{activeCategory !== 'All' ? ` in ${activeCategory}` : ''}
              </p>
              <p className="text-slate-500 text-sm mb-6">
                Explore our full library of technical guides, fleet maintenance, and regulatory insights.
              </p>
              <Link
                href="/blog"
                className="inline-block px-6 py-2.5 bg-amber-500 hover:bg-amber-400 text-navy-950 font-bold rounded-xl text-sm transition-colors shadow-sm"
              >
                View All Articles
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Blog CTA */}
      <section className="py-16 md:py-24 bg-[#F1EFE8] relative overflow-hidden">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
          <div className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 rounded-[2rem] p-8 lg:p-12 text-white shadow-2xl shadow-navy-900/30 border border-navy-700 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-[80px] -mr-20 -mt-20 z-0" />

            <div className="max-w-xl relative z-10 w-full">
              <SectionHeader
                badge="Expert Support"
                title="Have Questions About Our Products?"
                description="Whether you need help with part identification, cross-referencing, or engineering specifications, our technical team is ready to help."
                align="left"
                theme="dark"
                accentColor="amber"
                className="!mb-0"
              />
            </div>

            <div className="relative z-10 flex flex-col gap-4 w-full md:w-auto shrink-0">
              <Link
                href="/contact"
                className="inline-block w-full bg-amber-500 hover:bg-amber-400 text-navy-950 font-black text-center px-10 py-5 rounded-xl uppercase tracking-widest text-[14px] transition-all duration-300 shadow-xl shadow-amber-500/20 transform hover:-translate-y-1 whitespace-nowrap"
              >
                Talk to an Expert
              </Link>
            </div>
          </div>
        </div>
      </section>

      <TrendingModelsMarquee />
    </article>
  );
}
