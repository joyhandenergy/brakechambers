import React from 'react';
import BulkOemCard from '@/components/ui/BulkOemCard';
import ProductListGrid from '@/features/products/components/ProductListGrid';
import FacetedSidebar from '@/features/products/components/FacetedSidebar';
import MobileSidebarWrapper from '@/features/products/components/MobileSidebarWrapper';
import CategoryVisualizer from '@/features/products/components/CategoryVisualizer';
import TrustBanner from '@/components/ui/TrustBanner';
import FleetReviewsSection from '@/features/home/components/FleetReviewsSection';
import OEMQuickLinks from '@/features/oem/components/OEMQuickLinks';
import SubCategoryComparisonTable from '@/features/products/components/SubCategoryComparisonTable';
import SubCategoryWholesaleCTA from '@/features/products/components/SubCategoryWholesaleCTA';
import SubCategoryFAQ from '@/features/products/components/SubCategoryFAQ';
import PageHeader from '@/components/layout/PageHeader';
import ManufacturingQualityGrid from '@/features/products/components/ManufacturingQualityGrid';
import ApplicationScopeSection from '@/features/products/components/ApplicationScopeSection';
import { filterProductsBySearchParams } from '@/lib/listingFilters';
import { paginateItems, parsePageParam, PRODUCT_PAGE_SIZE, type RawSearchParams } from '@/lib/pagination';
import type { BrakeChamber } from '@/types';

interface ProductListingLayoutProps {
  title: string;
  description: string;
  badge?: string;
  badgeIcon?: React.ElementType;
  baseCategory: 'all' | 'spring-brake-chambers' | 'service-brake-chambers' | 'parts-and-kits' | 'air-disc-brake-actuators';
  basePath?: string;
  products: BrakeChamber[];
  searchParams?: RawSearchParams;
  visualizerType?: 'spring' | 'service' | 'parts' | 'adp';
  seoText?: React.ReactNode;
  breadcrumbs: { label: string; href?: string }[];
  isSubCategory?: boolean;
  cardType?: 'product' | 'accessory';
}

export default function ProductListingLayout({
  title,
  description,
  badge,
  badgeIcon,
  baseCategory,
  basePath,
  products: initialProducts,
  searchParams,
  visualizerType,
  seoText,
  breadcrumbs,
  isSubCategory = false,
  cardType = 'product',
}: ProductListingLayoutProps) {
  const resolvedBasePath = basePath || (baseCategory === 'all' ? '/products' : `/${baseCategory}`);
  const filteredProducts = filterProductsBySearchParams(initialProducts, searchParams);
  const requestedPage = parsePageParam(searchParams);
  const paginated = paginateItems(filteredProducts, requestedPage, PRODUCT_PAGE_SIZE);

  const itemListSchema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: paginated.currentPage > 1 ? `${title} - Page ${paginated.currentPage}` : title,
    description,
    numberOfItems: paginated.totalItems,
    itemListElement: paginated.items.map((p, index) => {
      const categorySegment =
        baseCategory === 'all'
          ? p.category === 'Spring Brake'
            ? 'spring-brake-chambers'
            : p.category === 'Service Brake'
              ? 'service-brake-chambers'
              : p.category === 'Air Disc Actuator'
                ? 'air-disc-brake-actuators'
                : 'parts-and-kits'
          : baseCategory;

      return {
        '@type': 'ListItem',
        position: paginated.startIndex + index + 1,
        name: p.name,
        url: `https://www.brakechambers.com/${categorySegment}/${p.slug}`,
      };
    }),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <PageHeader
        title={title}
        description={description}
        badge={badge}
        badgeIcon={badgeIcon}
        breadcrumbs={[{ label: 'Home', href: '/' }, ...breadcrumbs]}
      />
      <div
        className={`container mx-auto px-4 lg:px-8 pt-6 lg:pt-8 max-w-[1920px] ${
          isSubCategory ? 'pb-16 lg:pb-24' : 'pb-6 lg:pb-8'
        }`}
      >
        {!isSubCategory && <TrustBanner category={baseCategory} />}

        {/* Scroll Anchor positioned cleanly just before the product listing & sidebar */}
        <div id="product-listing-start" className="relative -top-4 scroll-mt-48 lg:scroll-mt-60" />
        <div id="product-listing" className="flex flex-col lg:flex-row gap-6 relative scroll-mt-48 lg:scroll-mt-60">
          <div className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-4">
            <MobileSidebarWrapper>
              <React.Suspense fallback={<div className="bg-white rounded-xl p-4 border border-slate-100 animate-pulse h-64" />}>
                <FacetedSidebar baseCategory={baseCategory} products={initialProducts} />
              </React.Suspense>
            </MobileSidebarWrapper>

            <BulkOemCard />
          </div>

          <div className="flex-grow min-w-0">
            <ProductListGrid
              products={paginated.items}
              totalItems={paginated.totalItems}
              currentPage={paginated.currentPage}
              pageSize={paginated.pageSize}
              startIndex={paginated.startIndex}
              baseCategory={baseCategory}
              basePath={resolvedBasePath}
              queryParams={searchParams}
              title={title}
              cardType={cardType}
            />

            {seoText && (
              <div className="mt-6 sm:mt-10 md:mt-16 bg-slate-50 border-y sm:border border-slate-200 rounded-none sm:rounded-2xl p-5 sm:p-8 text-slate-600 prose prose-slate max-w-none -mx-4 sm:mx-0 w-[calc(100%+2rem)] sm:w-auto">
                {seoText}
              </div>
            )}

            {isSubCategory && (
              <div className="flex flex-col gap-12 sm:gap-16 mt-10 sm:mt-16">
                <SubCategoryComparisonTable products={filteredProducts.slice(0, 6)} categoryName={title} />
                <SubCategoryWholesaleCTA categoryName={title} />
                <SubCategoryFAQ categoryName={title} />
              </div>
            )}
          </div>
        </div>

        {!isSubCategory && visualizerType && <CategoryVisualizer type={visualizerType} />}
        {!isSubCategory && <ApplicationScopeSection category={baseCategory} />}

        {!isSubCategory && (
          <>
            <ManufacturingQualityGrid category={baseCategory} />
            <OEMQuickLinks categoryName={title} />
          </>
        )}
      </div>

      {!isSubCategory && <FleetReviewsSection categoryName={title} />}
    </>
  );
}
