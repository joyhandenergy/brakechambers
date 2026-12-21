import type { Metadata } from 'next';
import BlogClient from '@/features/blog/components/BlogClient';
import SsrPagination from '@/components/Pagination/SsrPagination';
import { getBlogPosts, getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';
import { filterBlogPostsBySearchParams } from '@/lib/listingFilters';
import { BLOG_PAGE_SIZE, getSingleParam, paginateItems, parsePageParam, type RawSearchParams } from '@/lib/pagination';

export const revalidate = 86400;

export async function generateMetadata(props: {
  searchParams?: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const [seo, blogPosts] = await Promise.all([getPageSeo('/blog'), getBlogPosts()]);
  const { filteredPosts } = filterBlogPostsBySearchParams(blogPosts, searchParams);
  const { currentPage } = paginateItems(filteredPosts, parsePageParam(searchParams), BLOG_PAGE_SIZE);

  const title = seo?.title || 'Brake Chamber Blog: Technical Guides, How-To & Industry Insights | BRC';
  const description =
    seo?.description ||
    'Technical bulletins, installation guides, cross-reference updates, and regulatory compliance insights from BRC Brake Chambers.';

  return buildPageMetadata({
    title,
    description,
    path: '/blog',
    keywords: seo?.keywords,
    image: '/images/pageheaders/brc_blog.jpg',
    noIndex: filteredPosts.length === 0,
    page: currentPage,
    queryParams: searchParams,
  });
}

export default async function BlogPage(props: {
  searchParams?: Promise<RawSearchParams>;
}) {
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const blogPosts = await getBlogPosts();

  const postCounts: Record<string, number> = {
    All: blogPosts.length,
    'Technical Guides': 0,
    'How-To & Repair': 0,
    'Buying & Sourcing': 0,
    'Fleet Management': 0,
    'Industry & Compliance': 0,
  };
  blogPosts.forEach((post) => {
    if (postCounts[post.category] !== undefined) {
      postCounts[post.category]++;
    }
  });

  const { activeCategory, filteredPosts } = filterBlogPostsBySearchParams(blogPosts, searchParams);
  const paginated = paginateItems(filteredPosts, parsePageParam(searchParams), BLOG_PAGE_SIZE);
  const activeQuery = getSingleParam(searchParams?.q) || '';

  return (
    <BlogClient
      blogPosts={paginated.items}
      totalItems={paginated.totalItems}
      currentPage={paginated.currentPage}
      pageSize={paginated.pageSize}
      startIndex={paginated.startIndex}
      activeCategory={activeCategory}
      activeQuery={activeQuery}
      postCounts={postCounts}
      queryParams={searchParams}
      pagination={
        <SsrPagination
          currentPage={paginated.currentPage}
          totalItems={paginated.totalItems}
          pageSize={paginated.pageSize}
          basePath="/blog"
          queryParams={searchParams}
          itemLabel="articles"
        />
      }
    />
  );
}
