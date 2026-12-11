import React from 'react';
import Link from 'next/link';
import ProductListCard from '@/features/products/components/ProductListCard';
import AccessoryListCard from '@/features/products/product-detail/AccessoryListCard';
import SsrPagination from '@/components/Pagination/SsrPagination';
import { PRODUCT_PAGE_SIZE, type RawSearchParams } from '@/lib/pagination';
import { hasFacetOrSearchFilters } from '@/lib/seo';
import type { BrakeChamber } from '@/types';

interface ProductListGridProps {
  products: BrakeChamber[];
  totalItems: number;
  currentPage: number;
  pageSize?: number;
  startIndex: number;
  baseCategory: 'all' | 'spring-brake-chambers' | 'service-brake-chambers' | 'parts-and-kits' | 'air-disc-brake-actuators';
  basePath: string;
  queryParams?: RawSearchParams;
  title: string;
  cardType?: 'product' | 'accessory';
}

function resolveProductCategoryPath(
  product: BrakeChamber,
  baseCategory: ProductListGridProps['baseCategory']
): string {
  if (baseCategory !== 'all') return baseCategory;
  if (product.category === 'Spring Brake') return 'spring-brake-chambers';
  if (product.category === 'Service Brake') return 'service-brake-chambers';
  if (product.category === 'Air Disc Actuator') return 'air-disc-brake-actuators';
  if (product.category === 'Parts & Kits') return 'parts-and-kits';
  return 'products';
}

export default function ProductListGrid({
  products,
  totalItems,
  currentPage,
  pageSize = PRODUCT_PAGE_SIZE,
  startIndex,
  baseCategory,
  basePath,
  queryParams,
  title,
  cardType = 'product',
}: ProductListGridProps) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const rangeStart = totalItems > 0 ? startIndex + 1 : 0;
  const rangeEnd = Math.min(startIndex + products.length, totalItems);
  const hasFilters = hasFacetOrSearchFilters(queryParams);

  return (
    <>
      {/* Top Product Count & Page Indicator Bar */}
      <div className="bg-navy-900 p-3 rounded-xl shadow-md flex justify-between items-center mb-5 text-sm">
        <div className="text-white font-bold tracking-wide px-2">
          {totalItems > 0 ? (
            totalPages > 1 ? (
              <>
                Showing <span className="text-amber-400 font-extrabold">{rangeStart}–{rangeEnd}</span> of{' '}
                <span className="font-extrabold">{totalItems}</span> products
              </>
            ) : (
              <>
                Showing <span className="font-extrabold">{totalItems}</span>{' '}
                {totalItems === 1 ? 'product' : 'products'}
              </>
            )
          ) : hasFilters ? (
            'Showing 0 matching products'
          ) : (
            `${title} — Factory-Direct OEM Supply`
          )}
        </div>
        {totalPages > 1 && (
          <div className="text-amber-400 font-bold text-xs px-2 tracking-wider uppercase">
            Page {currentPage} of {totalPages}
          </div>
        )}
      </div>

      {products.length > 0 ? (
        <>
          <h2 className="sr-only">Available Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-4">
            {products.map((product) => {
              const catPath = resolveProductCategoryPath(product, baseCategory);
              return cardType === 'product' ? (
                <ProductListCard key={product.slug} product={product} categoryPath={catPath} />
              ) : (
                <AccessoryListCard key={product.slug} product={product} categoryPath={catPath} />
              );
            })}
          </div>
        </>
      ) : hasFilters ? (
        <div className="bg-slate-50 rounded-2xl p-8 sm:p-12 border border-slate-200 text-center">
          <h3 className="text-lg font-bold text-navy-900 mb-2">No Matching Products Found</h3>
          <p className="text-slate-600 mb-4">We couldn&apos;t find any products matching your selected filters.</p>
          <Link href={basePath} className="text-amber-600 font-bold hover:underline">
            Reset Filters &amp; View {title}
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-8 sm:p-10 border border-slate-200 shadow-sm text-center">
          <h3 className="text-xl font-extrabold text-navy-900 mb-2">Custom &amp; Bulk OEM Production Available</h3>
          <p className="text-slate-600 max-w-2xl mx-auto mb-6 text-sm md:text-base">
            We manufacture {title.toLowerCase()} to OEM drawings, sample tooling, and container-order specifications. Send us your target part numbers or specifications for direct factory pricing.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/quote" className="bg-amber-500 hover:bg-amber-400 text-navy-950 font-extrabold text-sm px-6 py-3 rounded-xl transition-colors">
              Request OEM Pricing
            </Link>
            <Link href="/products" className="bg-navy-900 hover:bg-navy-800 text-white font-bold text-sm px-6 py-3 rounded-xl transition-colors">
              Browse Full Catalog
            </Link>
          </div>
        </div>
      )}

      {/* Google-crawlable SSR Pagination */}
      <SsrPagination
        currentPage={currentPage}
        totalItems={totalItems}
        pageSize={pageSize}
        basePath={basePath}
        queryParams={queryParams}
        itemLabel="products"
      />
    </>
  );
}
