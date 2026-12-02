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
  const paginatedPath = (queryParams || safePage > 1)
    ? buildPaginatedHref(normalizedPath, queryParams, safePage)
    : (normalizedPath === '/' ? '' : normalizedPath);
  const canonicalUrl = `${SITE_URL}${paginatedPath === '/' ? '' : paginatedPath}`;
  const finalTitle = safePage > 1 && !title.endsWith(` - Page ${safePage}`)
    ? `${title} - Page ${safePage}`
    : title;
  const ogImage = resolveAbsoluteUrl(image || DEFAULT_OG_IMAGE);
  const resolvedAlt = imageAlt || finalTitle;

  return {
    title: finalTitle,
    description,
    ...(keywords ? { keywords } : {}),
    ...(noIndex
      ? {
          robots: {
            index: false,
            follow: false,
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
