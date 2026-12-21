import type { MetadataRoute } from 'next';
import { getProducts, getBlogPosts, getTechnicalResources } from '@/sanity/queries';
import { BRAKE_CHAMBERS } from '@/lib/data';
import { blogPosts as fallbackBlogPosts } from '@/data/blogPosts';
import { APPLICATION_DATA } from '@/data/applicationsData';
import { TECHNICAL_RESOURCES_DATA } from '@/lib/technicalResourcesData';
import { doesOemBrandMatchSlug, getCanonicalOemBrandSlug, matchBrandChambers, normalizeBrandToken } from '@/lib/oemBrandMatching';
import { filterSubCategoryProducts } from '@/lib/listingFilters';

export const revalidate = 86400; // revalidate sitemap every 24h (instant via /api/revalidate)

const STATIC_LAST_MOD = new Date('2026-12-21T00:00:00Z');

function resolveDate(raw?: string): Date {
  if (!raw) return STATIC_LAST_MOD;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? STATIC_LAST_MOD : parsed;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.brakechambers.com';

  const [productsResult, blogPostsResult, techResourcesResult] = await Promise.allSettled([
    getProducts(),
    getBlogPosts(),
    getTechnicalResources(),
  ]);

  let products: any[] =
    productsResult.status === 'fulfilled' && Array.isArray(productsResult.value) && productsResult.value.length > 0
      ? productsResult.value
      : BRAKE_CHAMBERS;

  if (!products || products.length === 0) {
    products = BRAKE_CHAMBERS;
  }

  let blogPosts: any[] =
    blogPostsResult.status === 'fulfilled' && Array.isArray(blogPostsResult.value) && blogPostsResult.value.length > 0
      ? blogPostsResult.value
      : fallbackBlogPosts;

  if (!blogPosts || blogPosts.length === 0) {
    blogPosts = fallbackBlogPosts;
  }

  const sanityResources: any[] =
    techResourcesResult.status === 'fulfilled' && Array.isArray(techResourcesResult.value)
      ? techResourcesResult.value
      : [];

  // Base routes
  const baseRoutes = [
    '',
    '/products',
    '/contact',
    '/quote',
    '/our-story',
    '/distributors',
    '/privacy',
    '/terms',
    '/warranty',
    '/shipping',
    '/blog',
    '/applications',
    '/technical-resources',

    // Manufacturing Hub
    '/manufacturing',
    '/manufacturing/process',
    '/manufacturing/material-sourcing',
    '/manufacturing/quality-assurance',
    '/manufacturing/research-development',
    '/manufacturing/custom-oem',
    '/manufacturing/private-label',
    '/manufacturing/high-volume-orders',

    // Top-level categories (include Parts & Kits only when products exist)
    '/spring-brake-chambers',
    '/service-brake-chambers',
    '/air-disc-brake-actuators',
    ...(products.some((p: any) => p.category === 'Parts & Kits') ? ['/parts-and-kits'] : []),

    // OEM Hub
    '/oem-cross-reference',
    '/oem-cross-reference/database',
    '/oem-cross-reference/request',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: STATIC_LAST_MOD,
    changeFrequency: 'weekly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  // Spring Brakes Categories (only non-empty subcategories to prevent Soft 404s)
  const springBrakeCategories = [
    '30-30-air-brake-chambers',
    '24-30-24-24-spring-brakes',
    '20-24-spring-brake-chambers',
    'type-30-30-piggyback-kits',
    '36-36-spring-brakes',
    '30-28-spring-brakes',
  ]
    .filter((slug) => filterSubCategoryProducts(products, 'spring-brake-chambers', slug).length > 0)
    .map((slug) => ({
      url: `${baseUrl}/spring-brake-chambers/${slug}`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }));

  // Service Chambers Categories
  const serviceChamberCategories = [
    'type-20-steer-axle-brake-chambers',
    'type-30-service-chambers',
    'type-12-16-24-service-chambers',
    'welded-clevis-brake-chambers',
    'type-36-service-chambers',
  ]
    .filter((slug) => filterSubCategoryProducts(products, 'service-brake-chambers', slug).length > 0)
    .map((slug) => ({
      url: `${baseUrl}/service-brake-chambers/${slug}`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }));

  // ADB Categories
  const adbCategories = [
    'type-16-18-adb-actuators',
    'type-20-24-air-disc-brake-actuator',
    'type-24-24-adb-chambers',
    'type-24-30-air-disc-brake-actuators',
  ]
    .filter((slug) => filterSubCategoryProducts(products, 'air-disc-brake-actuators', slug).length > 0)
    .map((slug) => ({
      url: `${baseUrl}/air-disc-brake-actuators/${slug}`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }));

  // Chamber Parts Categories (only non-empty subcategories)
  const partCategories = [
    'air-brake-chamber-rebuild-kits',
    'brake-chamber-diaphragms',
    'clevis-pins-slack-adjuster-hardware',
    'brake-chamber-caging-bolts-tools',
    'brake-chamber-clamp-bands',
    'automatic-manual-slack-adjusters',
  ]
    .filter((slug) => filterSubCategoryProducts(products, 'parts-and-kits', slug).length > 0)
    .map((slug) => ({
      url: `${baseUrl}/parts-and-kits/${slug}`,
      lastModified: STATIC_LAST_MOD,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }));

  // Applications (Dynamically pulls all 13 application and regional routes)
  const applicationRoutes = Object.keys(APPLICATION_DATA).map((slug) => ({
    url: `${baseUrl}/applications/${slug}`,
    lastModified: STATIC_LAST_MOD,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  // Canonical OEM Brands only (alias hubs like zf-wabco, tse-brakes, fuso 301-redirect to canonicals)
  const oemBrands: Array<{ slug: string; name: string }> = [
    { slug: 'bendix', name: 'Bendix' },
    { slug: 'meritor', name: 'Meritor' },
    { slug: 'haldex', name: 'Haldex' },
    { slug: 'wabco', name: 'WABCO' },
    { slug: 'knorr-bremse', name: 'Knorr-Bremse' },
    { slug: 'sorl', name: 'SORL Auto Parts' },
    { slug: 'mgm', name: 'MGM Brakes' },
    { slug: 'automann', name: 'Automann' },
    { slug: 'dexter', name: 'Dexter' },
    { slug: 'tse', name: 'TSE' },
    { slug: 'freightliner', name: 'Freightliner' },
    { slug: 'peterbilt', name: 'Peterbilt' },
    { slug: 'kenworth', name: 'Kenworth' },
    { slug: 'volvo-mack', name: 'Volvo / Mack' },
    { slug: 'navistar', name: 'Navistar' },
    { slug: 'scania', name: 'Scania' },
    { slug: 'man', name: 'MAN' },
    { slug: 'mercedes-benz', name: 'Mercedes-Benz Trucks' },
    { slug: 'daf', name: 'DAF' },
    { slug: 'iveco', name: 'Iveco' },
    { slug: 'bpw', name: 'BPW' },
    { slug: 'isuzu', name: 'Isuzu' },
    { slug: 'hino', name: 'Hino' },
    { slug: 'hino-isuzu', name: 'Hino / Isuzu' },
    { slug: 'mitsubishi-fuso', name: 'Mitsubishi Fuso' },
    { slug: 'nissan', name: 'Nissan' },
    { slug: 'nissan-ud', name: 'Nissan UD' },
    { slug: 'kamaz', name: 'Kamaz' },
    { slug: 'tayo-bc', name: 'Tayo-BC' },
    { slug: 'hendrickson', name: 'Hendrickson' },
    { slug: 'saf-holland', name: 'SAF-Holland' },
    { slug: 'kenno', name: 'KENNO' },
    { slug: 'oem-interchange', name: 'OEM Interchange' },
  ];
  // Discover any additional canonical OEM brands added dynamically in Sanity products
  const knownBrandSlugs = new Set(oemBrands.map((b) => b.slug));
  products.forEach((p: any) => {
    if (Array.isArray(p.oemPartNumbers)) {
      p.oemPartNumbers.forEach((oem: any) => {
        if (!oem?.brand) return;
        const cSlug = getCanonicalOemBrandSlug(oem.brand);
        if (cSlug && !knownBrandSlugs.has(cSlug)) {
          knownBrandSlugs.add(cSlug);
          oemBrands.push({ slug: cSlug, name: oem.brand });
        }
      });
    }
  });

  const oemCategories: Array<{ suffix: string; filter: string | null }> = [
    { suffix: '', filter: null },
    { suffix: '-spring-brake-chambers', filter: 'Spring Brake' },
    { suffix: '-service-brake-chambers', filter: 'Service Brake' },
    { suffix: '-air-disc-brake-actuators', filter: 'Air Disc Actuator' },
  ];

  const oemCrossReferenceHubs = oemBrands.flatMap((brand) =>
    oemCategories.flatMap((cat) => {
      const hasProductMatch = matchBrandChambers(products, brand.slug, brand.name, cat.filter).length > 0;
      const hasPartLink = products.some(
        (c: any) =>
          (!cat.filter || c.category === cat.filter) &&
          c.oemPartNumbers?.some((oem: any) => doesOemBrandMatchSlug(oem.brand, brand.slug))
      );
      if (!hasProductMatch && !hasPartLink) return [];
      return [
        {
          url: `${baseUrl}/oem-cross-reference/${brand.slug}${cat.suffix}`,
          lastModified: STATIC_LAST_MOD,
          changeFrequency: 'weekly' as const,
          priority: cat.suffix === '' ? 0.9 : 0.8,
        },
      ];
    })
  );

  // Individual OEM Part Number cross-reference pages (canonicalized)
  const seenOemUrls = new Set<string>();
  const oemPartRoutes: MetadataRoute.Sitemap = [];
  products.forEach((product) => {
    if (!Array.isArray(product.oemPartNumbers)) return;
    product.oemPartNumbers.forEach((oem: any) => {
      if (!oem?.partNumber) return;
      const brandSlug = getCanonicalOemBrandSlug(oem.brand);
      const partSlug = normalizeBrandToken(oem.partNumber);
      if (!partSlug) return;
      const url = `${baseUrl}/oem-cross-reference/${brandSlug}/${partSlug}`;
      if (!seenOemUrls.has(url)) {
        seenOemUrls.add(url);
        oemPartRoutes.push({
          url,
          lastModified: resolveDate(product.updatedAt || product.publishedAt),
          changeFrequency: 'monthly' as const,
          priority: 0.7,
        });
      }
    });
  });

  // Technical Resources synced dynamically with Sanity + built-in technical library
  const resourceMap = new Map<string, Date>();
  Object.keys(TECHNICAL_RESOURCES_DATA).forEach((slug) => resourceMap.set(slug, STATIC_LAST_MOD));
  sanityResources.forEach((res: any) => {
    if (res?.slug) {
      resourceMap.set(res.slug, resolveDate(res.updatedAt || res.publishedAt));
    }
  });
  const technicalResources = Array.from(resourceMap.entries()).map(([slug, lastMod]) => ({
    url: `${baseUrl}/technical-resources/${slug}`,
    lastModified: lastMod,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // Products from Sanity (or fallback)
  const productRoutes = products.map((product) => {
    let categoryPrefix = 'products';
    if (product.category === 'Spring Brake') categoryPrefix = 'spring-brake-chambers';
    else if (product.category === 'Service Brake') categoryPrefix = 'service-brake-chambers';
    else if (product.category === 'Air Disc Actuator') categoryPrefix = 'air-disc-brake-actuators';
    else if (product.category === 'Parts & Kits') categoryPrefix = 'parts-and-kits';

    return {
      url: `${baseUrl}/${categoryPrefix}/${product.slug}`,
      lastModified: resolveDate(product.updatedAt || product.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    };
  });

  // Blog Posts from Sanity (or fallback)
  const blogRoutes = blogPosts.map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: resolveDate(post.updatedAt || post.publishDate),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  const deduped = new Map<string, MetadataRoute.Sitemap[number]>();
  for (const entry of [
    ...baseRoutes,
    ...springBrakeCategories,
    ...serviceChamberCategories,
    ...adbCategories,
    ...partCategories,
    ...oemCrossReferenceHubs,
    ...oemPartRoutes,
    ...technicalResources,
    ...applicationRoutes,
    ...productRoutes,
    ...blogRoutes,
  ]) {
    if (!deduped.has(entry.url)) {
      deduped.set(entry.url, entry);
    }
  }

  return Array.from(deduped.values());
}
