import type { Metadata } from 'next';
import { buildPaginatedHref, type RawSearchParams } from './pagination';

export const SITE_URL = 'https://www.brakechambers.com';
export const SITE_NAME = 'BRC Brake Chambers';
export const DEFAULT_OG_IMAGE = '/images/pageheaders/brc_products.jpg';

export interface BuildMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[] | string;
  image?: string;
  imageAlt?: string;
  type?: 'website' | 'article';
  noIndex?: boolean;
  page?: number;
  queryParams?: RawSearchParams;
}

export function resolveAbsoluteUrl(urlOrPath?: string): string {
  if (!urlOrPath) return `${SITE_URL}${DEFAULT_OG_IMAGE}`;
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
    return urlOrPath;
  }
  return `${SITE_URL}${urlOrPath.startsWith('/') ? '' : '/'}${urlOrPath}`;
}

export function hasFacetOrSearchFilters(queryParams?: RawSearchParams): boolean {
  if (!queryParams) return false;
  return Object.entries(queryParams).some(([key, val]) => {
    if (key === 'page' || key === 'tab' || key === '_rsc') return false;
    if (typeof val === 'string') return val.trim().length > 0;
    if (Array.isArray(val)) return val.some((v) => typeof v === 'string' && v.trim().length > 0);
    return false;
  });
}

export function buildPageMetadata({
  title,
  description,
  path,
  keywords,
  image,
  imageAlt,
  type = 'website',
  noIndex = false,
  page = 1,
  queryParams,
}: BuildMetadataOptions): Metadata {
  const normalizedPath = path === '/' ? '/' : (path.startsWith('/') ? path : `/${path}`);
  const safePage = page > 1 ? page : 1;
  const isFacetedOrSearch = hasFacetOrSearchFilters(queryParams);
  const tabParam = queryParams?.tab;
  const canonicalQuery = isFacetedOrSearch
    ? undefined
    : (tabParam ? { tab: tabParam } : undefined);
  const paginatedPath = (canonicalQuery || safePage > 1)
    ? buildPaginatedHref(normalizedPath, canonicalQuery, safePage)
    : (normalizedPath === '/' ? '' : normalizedPath);
  const canonicalUrl = `${SITE_URL}${paginatedPath === '/' ? '' : paginatedPath}`;
  const finalTitle = safePage > 1 && !title.endsWith(` - Page ${safePage}`)
    ? `${title} - Page ${safePage}`
    : title;
  const ogImage = resolveAbsoluteUrl(image || DEFAULT_OG_IMAGE);
  const resolvedAlt = imageAlt || finalTitle;
  const shouldNoIndex = noIndex || isFacetedOrSearch;

  return {
    title: finalTitle,
    description,
    ...(keywords ? { keywords } : {}),
    ...(shouldNoIndex
      ? {
          robots: {
            index: false,
            follow: true,
          },
        }
      : {}),
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: finalTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: 'en_US',
      type,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: resolvedAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: finalTitle,
      description,
      images: [ogImage],
    },
  };
}
