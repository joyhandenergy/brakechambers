import React from 'react';
import Link from 'next/link';
import ProductListCard from '@/features/products/components/ProductListCard';
import AccessoryListCard from '@/features/products/product-detail/AccessoryListCard';
import SsrPagination from '@/components/Pagination/SsrPagination';
import { PRODUCT_PAGE_SIZE, type RawSearchParams } from '@/lib/pagination';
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
          ) : (
            'Showing 0 products'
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
      ) : (
        <div className="bg-slate-50 rounded-2xl p-8 sm:p-12 border border-slate-200 text-center">
          <h3 className="text-lg font-bold text-navy-900 mb-2">No Products Found</h3>
          <p className="text-slate-600 mb-4">We couldn&apos;t find any products matching your criteria.</p>
          <Link href={basePath} className="text-amber-600 font-bold hover:underline">
            View All {title}
          </Link>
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
