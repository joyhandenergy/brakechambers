import React from 'react';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getProducts, getPageSeo } from '@/sanity/queries';
import { CHAMBER_PARTS_KITS_META } from '@/lib/categoryMeta';
import { findProductBySlug } from '@/lib/slugMapping';
import { buildPageMetadata } from '@/lib/seo';
import { filterProductsBySearchParams, filterSubCategoryProducts } from '@/lib/listingFilters';
import { paginateItems, parsePageParam, PRODUCT_PAGE_SIZE, type RawSearchParams } from '@/lib/pagination';
import ProductListingLayout from '@/features/products/components/ProductListingLayout';
import ProductDetailLayout from '@/features/products/product-detail/ProductDetailLayout';

export const revalidate = 86400;

export async function generateStaticParams() {
  const allProducts = await getProducts();
  const categories = Object.keys(CHAMBER_PARTS_KITS_META)
    .filter((slug) => filterSubCategoryProducts(allProducts, 'parts-and-kits', slug).length > 0)
    .map((slug) => ({ slug }));
  const partsProducts = allProducts
    .filter((p) => p.category === 'Parts & Kits')
    .map((p) => ({ slug: p.slug }));
  return [...categories, ...partsProducts];
}

export async function generateMetadata(
  props: { params: Promise<{ slug: string }>; searchParams?: Promise<RawSearchParams> }
): Promise<Metadata> {
  const allProducts = await getProducts();
  const params = await props.params;
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const { slug } = params;
  
  const pageSeo = await getPageSeo(`/parts-and-kits/${slug}`);
  const meta = CHAMBER_PARTS_KITS_META[slug];
  if (meta || pageSeo) {
    const subProducts = filterSubCategoryProducts(allProducts, 'parts-and-kits', slug);
    const filtered = filterProductsBySearchParams(subProducts, searchParams);
    const { currentPage } = paginateItems(filtered, parsePageParam(searchParams), PRODUCT_PAGE_SIZE);
    const title = pageSeo?.title || meta?.title || `${slug} | BRC`;
    const description = pageSeo?.description || meta?.desc || 'Factory-direct brake chamber parts and kits.';
    return buildPageMetadata({
      title,
      description,
      path: `/parts-and-kits/${slug}`,
      keywords: pageSeo?.keywords?.length ? pageSeo.keywords : [meta?.name || slug, 'Commercial Air Brakes', 'Brake Chamber Parts'],
      image: '/images/products/brc-brake-chamber-replacement-parts-kits.jpg',
      noIndex: subProducts.length === 0,
      page: currentPage,
      queryParams: searchParams,
    });
  }

  const product = findProductBySlug(allProducts, slug, 'Parts & Kits');
  if (product) {
    const title = product.seo?.metaTitle || `${product.name} | BRC Manufacturer`;
    const description = product.seo?.metaDescription || (product.description ? product.description.replace(/<[^>]*>/g, '').slice(0, 160) : `Wholesale ${product.name}. Factory direct pricing.`);
    return buildPageMetadata({
      title,
      description,
      path: `/parts-and-kits/${product.slug}`,
      keywords: product.seo?.keywords,
      image: product.galleryUrls?.[0] || product.imageUrl || '/images/products/brc-brake-chamber-replacement-parts-kits.jpg',
    });
  }

  return { title: 'Not Found' };
}

export default async function ChamberPartsKitsSlugPage(
  props: { 
    params: Promise<{ slug: string }>,
    searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
  }
) {
  const allProducts = await getProducts();
  const params = await props.params;
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const { slug } = params;

  // 1. Is it a Sub-Category?
  const meta = CHAMBER_PARTS_KITS_META[slug];
  if (meta) {
    const products = filterSubCategoryProducts(allProducts, 'parts-and-kits', slug);

    return (
      <ProductListingLayout
        title={meta.name}
        description={meta.desc}
        badge="Sub-Category"
        baseCategory="parts-and-kits"
        basePath={`/parts-and-kits/${slug}`}
        products={products}
        searchParams={searchParams}
        seoText={meta.seoText}
        isSubCategory={true}
        breadcrumbs={[
          { label: 'Chamber Parts & Kits', href: '/parts-and-kits' },
          { label: meta.name }
        ]}
        cardType="product"
      />
    );
  }

  // 2. Is it a specific product?
  const product = findProductBySlug(allProducts, slug, 'Parts & Kits');
  if (product) {
    if (product.slug !== slug) {
      permanentRedirect(`/parts-and-kits/${product.slug}`);
    }
    return (
      <ProductDetailLayout 
        product={product} 
        categoryName="Parts & Kits" 
        categoryPath="parts-and-kits" 
      />
    );
  }

  notFound();
}
