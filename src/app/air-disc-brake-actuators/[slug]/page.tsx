import React from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getProducts, getPageSeo } from '@/sanity/queries';
import { AIR_DISC_ACTUATORS_META } from '@/lib/categoryMeta';
import { findProductBySlug } from '@/lib/slugMapping';
import { buildPageMetadata } from '@/lib/seo';
import { filterProductsBySearchParams, filterSubCategoryProducts } from '@/lib/listingFilters';
import { paginateItems, parsePageParam, PRODUCT_PAGE_SIZE, type RawSearchParams } from '@/lib/pagination';
import ProductListingLayout from '@/features/products/components/ProductListingLayout';
import ProductDetailLayout from '@/features/products/product-detail/ProductDetailLayout';

export const revalidate = 86400;

export async function generateStaticParams() {
  const BRAKE_CHAMBERS = await getProducts();
  const categories = Object.keys(AIR_DISC_ACTUATORS_META)
    .filter((slug) => filterSubCategoryProducts(BRAKE_CHAMBERS, 'air-disc-brake-actuators', slug).length > 0)
    .map((slug) => ({ slug }));
  const adbProducts = BRAKE_CHAMBERS
    .filter((p) => p.category === 'Air Disc Actuator')
    .map((p) => ({ slug: p.slug }));
  return [...categories, ...adbProducts];
}

export async function generateMetadata(
  props: { params: Promise<{ slug: string }>; searchParams?: Promise<RawSearchParams> }
): Promise<Metadata> {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const { slug } = params;
  
  const pageSeo = await getPageSeo(`/air-disc-brake-actuators/${slug}`);
  const meta = AIR_DISC_ACTUATORS_META[slug];
  if (meta || pageSeo) {
    const subProducts = filterSubCategoryProducts(BRAKE_CHAMBERS, 'air-disc-brake-actuators', slug);
    const filtered = filterProductsBySearchParams(subProducts, searchParams);
    const { currentPage } = paginateItems(filtered, parsePageParam(searchParams), PRODUCT_PAGE_SIZE);
    const title = pageSeo?.title || meta?.title || `${slug} | BRC`;
    const description = pageSeo?.description || meta?.desc || 'Factory-direct air disc brake actuators.';
    return buildPageMetadata({
      title,
      description,
      path: `/air-disc-brake-actuators/${slug}`,
      keywords: pageSeo?.keywords?.length ? pageSeo.keywords : [meta?.name || slug, 'Air Disc Brakes', 'ADB Actuators', 'Commercial Air Brakes'],
      image: '/images/products/brc-commercial-air-disc-brake-actuators.jpg',
      noIndex: subProducts.length === 0,
      page: currentPage,
      queryParams: searchParams,
    });
  }

  const product = findProductBySlug(BRAKE_CHAMBERS, slug, 'Air Disc Actuator');
  if (product) {
    const title = product.seo?.metaTitle || `${product.name} | BRC Manufacturer`;
    const description = product.seo?.metaDescription || `Wholesale ${product.name}. Factory direct pricing.`;
    return buildPageMetadata({
      title,
      description,
      path: `/air-disc-brake-actuators/${product.slug}`,
      keywords: product.seo?.keywords || [product.type, product.name, 'Air Disc Brake Actuator', 'BRC'],
      image: product.galleryUrls?.[0] || product.imageUrl || '/images/products/brc-commercial-air-disc-brake-actuators.jpg',
    });
  }

  return { title: 'Not Found' };
}

export default async function AirDiscActuatorsSlugPage(
  props: { 
    params: Promise<{ slug: string }>,
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const { slug } = params;

  // 1. Is it a Sub-Category?
  const meta = AIR_DISC_ACTUATORS_META[slug];
  if (meta) {
    const products = filterSubCategoryProducts(BRAKE_CHAMBERS, 'air-disc-brake-actuators', slug);

    return (
      <ProductListingLayout
        title={meta.name}
        description={meta.desc}
        badge="Sub-Category"
        baseCategory="air-disc-brake-actuators"
        basePath={`/air-disc-brake-actuators/${slug}`}
        products={products}
        searchParams={searchParams}
        seoText={meta.seoText}
        isSubCategory={true}
        breadcrumbs={[
          { label: 'Air Disc Actuators', href: '/air-disc-brake-actuators' },
          { label: meta.name }
        ]}
      />
    );
  }

  // 2. Is it a specific product?
  const product = findProductBySlug(BRAKE_CHAMBERS, slug, 'Air Disc Actuator');
  if (product) {
    if (product.slug !== slug) {
      permanentRedirect(`/air-disc-brake-actuators/${product.slug}`);
    }
    return (
      <ProductDetailLayout 
        product={product} 
        categoryName="Air Disc Actuators" 
        categoryPath="air-disc-brake-actuators" 
      />
    );
  }

  notFound();
}
