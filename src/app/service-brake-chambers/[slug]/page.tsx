import React from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getProducts, getPageSeo } from '@/sanity/queries';
import { SERVICE_CHAMBERS_META } from '@/lib/categoryMeta';
import { findProductBySlug } from '@/lib/slugMapping';
import { buildPageMetadata } from '@/lib/seo';
import { filterProductsBySearchParams, filterSubCategoryProducts } from '@/lib/listingFilters';
import { paginateItems, parsePageParam, PRODUCT_PAGE_SIZE, type RawSearchParams } from '@/lib/pagination';
import ProductListingLayout from '@/features/products/components/ProductListingLayout';
import ProductDetailLayout from '@/features/products/product-detail/ProductDetailLayout';

export const revalidate = 86400;

const SERVICE_SUBCATEGORY_ALIAS_REDIRECTS: Record<string, string> = {
  'type-20-service-brake-chambers': 'type-20-steer-axle-brake-chambers',
  'type-30-service-brake-chambers': 'type-30-service-chambers',
  'type-36-service-brake-chambers': 'type-36-service-chambers',
};

export async function generateStaticParams() {
  const BRAKE_CHAMBERS = await getProducts();
  const categories = Object.keys(SERVICE_CHAMBERS_META)
    .filter((slug) => filterSubCategoryProducts(BRAKE_CHAMBERS, 'service-brake-chambers', slug).length > 0)
    .map((slug) => ({ slug }));
  const serviceProducts = BRAKE_CHAMBERS
    .filter((p) => p.category === 'Service Brake')
    .map((p) => ({ slug: p.slug }));
  return [...categories, ...serviceProducts];
}

export async function generateMetadata(
  props: { params: Promise<{ slug: string }>; searchParams?: Promise<RawSearchParams> }
): Promise<Metadata> {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const { slug } = params;
  
  const pageSeo = await getPageSeo(`/service-brake-chambers/${slug}`);
  const meta = SERVICE_CHAMBERS_META[slug];
  if (meta || pageSeo) {
    const subProducts = filterSubCategoryProducts(BRAKE_CHAMBERS, 'service-brake-chambers', slug);
    const filtered = filterProductsBySearchParams(subProducts, searchParams);
    const { currentPage } = paginateItems(filtered, parsePageParam(searchParams), PRODUCT_PAGE_SIZE);
    const title = pageSeo?.title || meta?.title || `${slug} | BRC`;
    const description = pageSeo?.description || meta?.desc || 'Factory-direct service brake chambers.';
    return buildPageMetadata({
      title,
      description,
      path: `/service-brake-chambers/${slug}`,
      keywords: pageSeo?.keywords?.length ? pageSeo.keywords : [meta?.name || slug, 'Commercial Air Brakes', 'Service Brake Chambers'],
      image: '/images/products/brc-commercial-truck-service-brake-chambers.jpg',
      noIndex: subProducts.length === 0,
      page: currentPage,
      queryParams: searchParams,
    });
  }

  const product = findProductBySlug(BRAKE_CHAMBERS, slug, 'Service Brake');
  if (product) {
    const title = product.seo?.metaTitle || `${product.name} | BRC Manufacturer`;
    const description = product.seo?.metaDescription || `Wholesale ${product.name}. Factory direct pricing.`;
    return buildPageMetadata({
      title,
      description,
      path: `/service-brake-chambers/${product.slug}`,
      keywords: product.seo?.keywords || [product.type, product.name, 'Service Brake Chamber', 'BRC'],
      image: product.galleryUrls?.[0] || product.imageUrl || '/images/products/brc-commercial-truck-service-brake-chambers.jpg',
    });
  }

  return { title: 'Not Found' };
}

export default async function ServiceBrakesSlugPage(
  props: { 
    params: Promise<{ slug: string }>,
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const { slug } = params;

  const aliasTarget = SERVICE_SUBCATEGORY_ALIAS_REDIRECTS[slug];
  if (aliasTarget) {
    permanentRedirect(`/service-brake-chambers/${aliasTarget}`);
  }

  // 1. Is it a Sub-Category?
  const meta = SERVICE_CHAMBERS_META[slug];
  if (meta) {
    const products = filterSubCategoryProducts(BRAKE_CHAMBERS, 'service-brake-chambers', slug);

    return (
      <ProductListingLayout
        title={meta.name}
        description={meta.desc}
        badge="Sub-Category"
        baseCategory="service-brake-chambers"
        basePath={`/service-brake-chambers/${slug}`}
        products={products}
        searchParams={searchParams}
        seoText={meta.seoText}
        isSubCategory={true}
        breadcrumbs={[
          { label: 'Service Brakes', href: '/service-brake-chambers' },
          { label: meta.name }
        ]}
      />
    );
  }

  // 2. Is it a specific product?
  const product = findProductBySlug(BRAKE_CHAMBERS, slug, 'Service Brake');
  if (product) {
    if (product.slug !== slug) {
      permanentRedirect(`/service-brake-chambers/${product.slug}`);
    }
    return (
      <ProductDetailLayout 
        product={product} 
        categoryName="Service Chambers" 
        categoryPath="service-brake-chambers" 
      />
    );
  }

  notFound();
}
