import { cache } from 'react';
import { groq } from 'next-sanity';
import { client } from './lib/client';
import { BrakeChamber, BrakeAccessory, BlogPost } from '@/types';
import { blogPosts } from '@/data/blogPosts';
import { TECHNICAL_RESOURCES_DATA } from '@/lib/technicalResourcesData';

export const SANITY_CACHE_TAG = 'sanity-cms';
export const SANITY_REVALIDATE_SECONDS = 86400; // 24 hours; instant refresh via /api/revalidate

const QUOTA_COOLDOWN_MS = 15 * 60 * 1000; // 15-minute backoff on Sanity 402/429 quota limits
let sanityQuotaCooldownUntil = 0;

export function resetSanityQuotaCooldown() {
  sanityQuotaCooldownUntil = 0;
}

function isQuotaOrRateLimitError(err: unknown): boolean {
  const e = err as { statusCode?: number; status?: number; response?: { statusCode?: number }; message?: string };
  const status = e?.statusCode ?? e?.status ?? e?.response?.statusCode;
  if (status === 402 || status === 429) return true;
  const msg = String(e?.message || err || '');
  return /\b(402|429)\b|quota|payment required|rate limit|too many requests/i.test(msg);
}

async function fetchFromSanity<T>(
  query: string,
  params: Record<string, unknown> = {},
  contextLabel = 'Sanity'
): Promise<T | null> {
  if (Date.now() < sanityQuotaCooldownUntil) {
    return null;
  }

  try {
    return await client.fetch<T>(query, params, {
      next: {
        revalidate: SANITY_REVALIDATE_SECONDS,
        tags: [SANITY_CACHE_TAG],
      },
    });
  } catch (err) {
    if (isQuotaOrRateLimitError(err)) {
      sanityQuotaCooldownUntil = Date.now() + QUOTA_COOLDOWN_MS;
      console.warn(
        `[${contextLabel}] Sanity quota/rate limit (402/429) reached. Pausing Sanity fetches for 15 minutes and serving fallback data.`
      );
    } else {
      console.warn(`[${contextLabel}] Sanity fetch failed, using fallback data:`, err);
    }
    return null;
  }
}

// We project the data to match the existing TypeScript interfaces 
// so the rest of the application doesn't need to change.
export const allProductsQuery = groq`*[_type == "product"] {
  "slug": slug.current,
  name,
  brandSlug,
  category,
  priceUSD,
  type,
  modelDesignation,
  brakingMethod,
  strokeSize,
  strokeInch,
  pushRodLengthInch,
  dutySpec,
  mountType,
  application,
  crossReferenceBrands,
  oemPartNumbers,
  hiddenSearchTags,
  material,
  includedItems,
  description,
  specifications,
  galleryUrls,
  factoryVideoUrl,
  promoVideoUrl,
  stock,
  publishedAt,
  "updatedAt": _updatedAt,
  moq,
  palletQuantity,
  "uploadedImages": images[].asset->url,
  "seo": seo {
    metaTitle,
    metaDescription,
    keywords
  }
}`;

export const allBlogPostsQuery = groq`*[_type == "post"] | order(publishedAt desc) {
  "slug": slug.current,
  title,
  category,
  "publishDate": publishedAt,
  "updatedAt": _updatedAt,
  readTime,
  excerpt,
  "imageUrl": coalesce(imageUrl, mainImage.asset->url, "/images/pageheaders/brc_blog.jpg"),
  "featuredImageUrl": coalesce(imageUrl, mainImage.asset->url, "/images/pageheaders/brc_blog.jpg"),
  body,
  "content": contentHtml,
  "metaTitle": seo.metaTitle,
  "metaDescription": seo.metaDescription,
  "tags": coalesce(seo.keywords, [])
}`;

export const singleBlogPostQuery = groq`*[_type == "post" && (slug.current == $slug || slug.current == $canonicalSlug)][0] {
  "slug": slug.current,
  title,
  category,
  "publishDate": publishedAt,
  "updatedAt": _updatedAt,
  readTime,
  excerpt,
  "imageUrl": coalesce(imageUrl, mainImage.asset->url, "/images/pageheaders/brc_blog.jpg"),
  "featuredImageUrl": coalesce(imageUrl, mainImage.asset->url, "/images/pageheaders/brc_blog.jpg"),
  body,
  "content": contentHtml,
  "metaTitle": seo.metaTitle,
  "metaDescription": seo.metaDescription,
  "tags": coalesce(seo.keywords, [])
}`;

export const allPagesQuery = groq`*[_type == "page"] {
  title,
  path,
  seo {
    metaTitle,
    metaDescription,
    keywords
  }
}`;

export const allTechnicalResourcesQuery = groq`*[_type == "technicalResource"] | order(category asc, title asc) {
  ...,
  "slug": slug.current,
  "updatedAt": _updatedAt
}`;

function sanitizeChinese<T>(data: T): T {
  if (typeof data === 'string') {
    return (data as string)
      .replace(/[\u4e00-\u9fa5]/g, '')
      .replace(/\s*\(\s*\)/g, '')
      .replace(/\s*（\s*）/g, '')
      .trim() as unknown as T;
  }
  if (Array.isArray(data)) {
    return data.map(item => sanitizeChinese(item)) as unknown as T;
  }
  if (data !== null && typeof data === 'object') {
    const cleaned: any = {};
    for (const [key, value] of Object.entries(data)) {
      cleaned[key] = sanitizeChinese(value);
    }
    return cleaned as T;
  }
  return data;
}

import { BRAKE_CHAMBERS } from '@/lib/data';
import { LOCAL_TO_SANITY_SLUG, SANITY_TO_LOCAL_SLUG, matchProductSlug } from '@/lib/slugMapping';

export function getDefaultProductImage(category?: string): string {
  if (category === 'Spring Brake') return '/productsImage/brc-t3030-mgm-spring-brake-7-v2.jpg';
  if (category === 'Air Disc Actuator') return '/productsImage/brc-t2424-short-stroke-combo-18.jpg';
  if (category === 'Parts & Kits') return '/images/products/brc-brake-chamber-replacement-parts-kits.jpg';
  return '/productsImage/brc-t16-single-brake-1.jpg';
}

export const getProducts = cache(async (): Promise<BrakeChamber[]> => {
  const products = await fetchFromSanity<any[]>(allProductsQuery, {}, 'getProducts');
  if (products && Array.isArray(products) && products.length > 0) {
    const sanitized = sanitizeChinese(products);
    return sanitized.map((p: any) => {
      // Map legacy /products/ to new /productsImage/ folder
      const rawGallery = p.galleryUrls || [];
      const normalizedGallery = rawGallery.map((url: string) => {
        if (typeof url === 'string') {
          return url.replace(/^\/products\//, '/productsImage/');
        }
        return url;
      });

      const categoryDefault = getDefaultProductImage(p.category);

      // If images are uploaded in Sanity Studio, put them first
      const galleryUrls = p.uploadedImages && p.uploadedImages.length > 0
        ? [...p.uploadedImages, ...normalizedGallery]
        : (normalizedGallery.length > 0 ? normalizedGallery : [categoryDefault]);

      const fallbackChamber = BRAKE_CHAMBERS.find(b =>
        b.slug === p.slug ||
        LOCAL_TO_SANITY_SLUG[b.slug] === p.slug ||
        SANITY_TO_LOCAL_SLUG[p.slug] === b.slug ||
        b.name.trim().toLowerCase() === p.name?.trim().toLowerCase()
      );

      const oemPartNumbers = (p.oemPartNumbers && p.oemPartNumbers.length > 0)
        ? p.oemPartNumbers
        : fallbackChamber?.oemPartNumbers;
      const hiddenSearchTags = (p.hiddenSearchTags && p.hiddenSearchTags.length > 0)
        ? p.hiddenSearchTags
        : fallbackChamber?.hiddenSearchTags;
      const crossReferenceBrands = (p.crossReferenceBrands && p.crossReferenceBrands.length > 0)
        ? p.crossReferenceBrands
        : fallbackChamber?.crossReferenceBrands;

      const aliases = Array.from(new Set([
        p.slug,
        fallbackChamber?.slug,
        SANITY_TO_LOCAL_SLUG[p.slug],
        LOCAL_TO_SANITY_SLUG[p.slug]
      ].filter(Boolean) as string[]));

      return {
        ...p,
        aliases,
        oemPartNumbers: oemPartNumbers || [],
        hiddenSearchTags: hiddenSearchTags || [],
        crossReferenceBrands: crossReferenceBrands || fallbackChamber?.crossReferenceBrands || [],
        galleryUrls,
        imageUrl: galleryUrls[0] || categoryDefault,
      };
    });
  }
  return BRAKE_CHAMBERS.map(b => ({
    ...b,
    aliases: Array.from(new Set([b.slug, LOCAL_TO_SANITY_SLUG[b.slug]].filter(Boolean) as string[]))
  }));
});

export function resolveBlogCategory(category?: string, slug?: string): string {
  // Direct post-level assignment requested
  if (slug === 'how-to-buy-brake-chambers-trucks-trailers') return 'Buying & Sourcing';
  if (slug === 'how-to-diagnose-air-leaks-spring-brake-chambers' || slug === 'diagnose-air-leaks-spring-brake-chambers') return 'How-To & Repair';
  if (slug === 'air-disc-brakes-vs-drum-brakes-future-of-trucking' || slug === 'air-disc-vs-drum-brakes') return 'Industry & Compliance';
  if (slug === 'brake-chamber-sizing-guide-type-30-24-16' || slug === 'brake-chamber-sizing-guide') return 'Technical Guides';
  if (slug === 'usa-brake-chamber-regulations-fmvss-121-compliance' || slug === 'fmvss-121-compliance-importers') return 'Industry & Compliance';
  if (slug === 'fleet-brake-maintenance-reduce-downtime-save-money' || slug === 'fleet-brake-maintenance-guide') return 'Fleet Management';
  if (slug === 'arctic-mining-success' || slug === 'cold-weather-brake-chambers') return 'Technical Guides';

  // General legacy category fallback mapping
  if (category === 'Buying Guide') return 'Buying & Sourcing';
  if (category === 'How-To') return 'How-To & Repair';
  if (category === 'Technical Guide') return 'Technical Guides';
  if (category === 'Innovation' || category === 'Industry News') return 'Industry & Compliance';
  
  return category || 'Technical Guides';
}

export const getBlogPosts = cache(async (): Promise<BlogPost[]> => {
  const sanityPosts = await fetchFromSanity<any[]>(allBlogPostsQuery, {}, 'getBlogPosts');
  if (sanityPosts && sanityPosts.length > 0) {
    return sanityPosts.map((p: any) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt || '',
      body: p.body || null,
      content: p.content || '',
      featuredImageUrl: p.featuredImageUrl || p.imageUrl || '/images/pageheaders/brc_blog.jpg',
      imageUrl: p.imageUrl || p.featuredImageUrl || '/images/pageheaders/brc_blog.jpg',
      publishDate: p.publishDate || p.publishedAt || '',
      updatedAt: p.updatedAt || p.publishDate || p.publishedAt || '',
      date: p.publishDate || p.publishedAt || '',
      category: resolveBlogCategory(p.category, p.slug),
      readTime: p.readTime || '5 min read',
      metaTitle: p.metaTitle,
      metaDescription: p.metaDescription,
      tags: p.tags || [],
    }));
  }

  // Graceful fallback to local data
  return blogPosts.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    content: p.content,
    featuredImageUrl: p.imageUrl,
    imageUrl: p.imageUrl,
    publishDate: p.date,
    date: p.date,
    category: resolveBlogCategory(p.category, p.slug),
    readTime: p.readTime,
    metaTitle: p.metaTitle,
    metaDescription: p.metaDescription,
    tags: p.tags || [],
  }));
});

export const getBlogPostBySlug = cache(async (slug: string, canonicalSlug?: string): Promise<BlogPost | null> => {
  const cSlug = canonicalSlug || slug;
  const allPosts = await getBlogPosts();
  return allPosts.find((p) => p.slug === cSlug || p.slug === slug) || null;
});

export const getPages = cache(async () => {
  const pages = await fetchFromSanity<any[]>(allPagesQuery, {}, 'getPages');
  return Array.isArray(pages) ? pages : [];
});

export interface PageSeoResult {
  title?: string;
  description?: string;
  keywords?: string[];
  canonical?: string;
}

export const getPageSeo = cache(async (path: string): Promise<PageSeoResult | null> => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const altPath = normalizedPath.endsWith('/') && normalizedPath.length > 1
    ? normalizedPath.slice(0, -1)
    : `${normalizedPath}/`;

  const pages = await getPages();
  const page = pages.find((p: any) => p?.path === normalizedPath || p?.path === altPath);

  if (page?.seo?.metaTitle || page?.seo?.metaDescription) {
    return {
      title: page.seo.metaTitle || page.title,
      description: page.seo.metaDescription || undefined,
      keywords: page.seo.keywords || [],
      canonical: `https://www.brakechambers.com${normalizedPath === '/' ? '' : normalizedPath}`,
    };
  }
  return null;
});

export const getTechnicalResources = cache(async () => {
  const sanityResources = await fetchFromSanity<any[]>(allTechnicalResourcesQuery, {}, 'getTechnicalResources');
  if (sanityResources && sanityResources.length > 0) {
    return sanityResources;
  }
  return Object.entries(TECHNICAL_RESOURCES_DATA).map(([slug, item]: [string, any]) => ({
    ...item,
    slug,
  }));
});

export const getTechnicalResourceBySlug = cache(async (slug: string) => {
  const resources = await getTechnicalResources();
  const match = resources.find((r: any) => r?.slug === slug);
  return match || TECHNICAL_RESOURCES_DATA[slug] || null;
});

