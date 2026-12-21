import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import ProductsClient from '@/features/products/components/ProductsClient';
import ProductListGrid from '@/features/products/components/ProductListGrid';
import FacetedSidebar from '@/features/products/components/FacetedSidebar';
import MobileSidebarWrapper from '@/features/products/components/MobileSidebarWrapper';
import { getPageSeo, getProducts } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';
import { filterProductsBySearchParams } from '@/lib/listingFilters';
import { getSingleParam, paginateItems, parsePageParam, PRODUCT_PAGE_SIZE, type RawSearchParams } from '@/lib/pagination';

export const revalidate = 86400;

export async function generateMetadata(props: {
  searchParams?: Promise<RawSearchParams>;
}): Promise<Metadata> {
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const [seo, allProducts] = await Promise.all([getPageSeo('/products'), getProducts()]);
  const filtered = filterProductsBySearchParams(allProducts, searchParams);
  const { currentPage } = paginateItems(filtered, parsePageParam(searchParams), PRODUCT_PAGE_SIZE);

  const title = seo?.title || 'Air Brake Chambers for Semi Trucks & Trailers | BRC';
  const description =
    seo?.description ||
    'Browse BRC air brake chambers for semi trucks and trailers: 30/30 (3030) spring brakes, Type 24 service chambers, ADB actuators & replacement parts.';

  return buildPageMetadata({
    title,
    description,
    path: '/products',
    keywords: seo?.keywords?.length
      ? seo.keywords
      : ['Air Brake Chambers', 'Commercial Brake Chambers', 'Semi Truck Brake Chambers', 'Trailer Brake Chambers', '3030 Brake Chamber', 'Type 24 Brake Chamber', 'Long Stroke Brake Chambers', 'OEM Replacements'],
    image: '/images/pageheaders/brc_products.jpg',
    page: currentPage,
    queryParams: searchParams,
  });
}

export default async function ProductsPage(props: {
  searchParams?: Promise<RawSearchParams>;
}) {
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const products = await getProducts();
  const filteredProducts = filterProductsBySearchParams(products, searchParams);
  const paginated = paginateItems(filteredProducts, parsePageParam(searchParams), PRODUCT_PAGE_SIZE);
  const activeQuery = getSingleParam(searchParams?.q) || '';
  const hasFiltersOrSubpage = Boolean(
    paginated.currentPage > 1 ||
      (searchParams && Object.keys(searchParams).some((k) => k !== '_rsc' && k !== 'page'))
  );

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name:
      paginated.currentPage > 1
        ? `BRC Commercial Brake Chambers & Actuators - Page ${paginated.currentPage}`
        : 'BRC Commercial Brake Chambers & Actuators',
    description: 'Full catalog of OEM-quality spring brake chambers, service chambers, and air disc actuators.',
    url: 'https://www.brakechambers.com/products',
    numberOfItems: paginated.totalItems,
    itemListElement: paginated.items.map((p, index) => {
      let categoryPrefix = 'products';
      if (p.category === 'Spring Brake') categoryPrefix = 'spring-brake-chambers';
      else if (p.category === 'Service Brake') categoryPrefix = 'service-brake-chambers';
      else if (p.category === 'Air Disc Actuator') categoryPrefix = 'air-disc-brake-actuators';
      else if (p.category === 'Parts & Kits') categoryPrefix = 'parts-and-kits';

      return {
        '@type': 'ListItem',
        position: paginated.startIndex + index + 1,
        name: p.name,
        url: `https://www.brakechambers.com/${categoryPrefix}/${p.slug}`,
      };
    }),
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />

      {!hasFiltersOrSubpage && <ProductsClient />}

      {/* Full SSR-Paginated Catalog Section */}
      <section id="product-listing" className="bg-slate-50 border-t border-slate-200 py-12 md:py-16">
        <div className="container mx-auto px-4 lg:px-8 max-w-[1920px]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-amber-600 mb-2">
                Full Product Catalog
              </p>
              {hasFiltersOrSubpage ? (
                <h1 className="text-2xl sm:text-3xl font-black text-navy-950 tracking-tight">
                  All Commercial Brake Chambers &amp; Actuators
                </h1>
              ) : (
                <h2 className="text-2xl sm:text-3xl font-black text-navy-950 tracking-tight">
                  All Commercial Brake Chambers &amp; Actuators
                </h2>
              )}
            </div>

            <form action="/products" method="GET" className="flex items-center gap-2 w-full lg:w-96">
              <input
                type="search"
                name="q"
                defaultValue={activeQuery}
                placeholder="Search model, type, or OEM #..."
                aria-label="Search brake chamber catalog"
                className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm text-navy-950 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
              />
              <button
                type="submit"
                className="bg-navy-900 hover:bg-amber-500 hover:text-navy-950 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors cursor-pointer shrink-0"
              >
                Search
              </button>
              {hasFiltersOrSubpage && (
                <Link
                  href="/products"
                  className="text-xs font-bold text-amber-700 hover:underline px-2 shrink-0"
                >
                  Reset
                </Link>
              )}
            </form>
          </div>

          <div className="flex flex-col lg:flex-row gap-6 relative">
            <div className="w-full lg:w-64 flex-shrink-0">
              <MobileSidebarWrapper>
                <React.Suspense fallback={<div className="bg-white rounded-xl p-4 border border-slate-100 animate-pulse h-64" />}>
                  <FacetedSidebar baseCategory="all" products={products} />
                </React.Suspense>
              </MobileSidebarWrapper>
            </div>

            <div className="flex-grow min-w-0">
              <ProductListGrid
                products={paginated.items}
                totalItems={paginated.totalItems}
                currentPage={paginated.currentPage}
                pageSize={paginated.pageSize}
                startIndex={paginated.startIndex}
                baseCategory="all"
                basePath="/products"
                queryParams={searchParams}
                title="All Brake Chambers"
                cardType="product"
              />
            </div>
          </div>
        </div>
      </section>

      <BreadcrumbSchema items={[{ name: 'Products' }]} />
    </main>
  );
}
