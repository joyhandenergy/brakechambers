import type { BlogPost, BrakeChamber } from '@/types';
import { getSingleParam, type RawSearchParams } from './pagination';
import { BLOG_CATEGORIES, type BlogCategory } from '@/components/ui/BlogTabs';
import { doesOemBrandMatchSlug, getBrandAliasTokens, normalizeBrandToken } from './oemBrandMatching';

/**
 * Apply shared faceted & search query filters to a product list on the server.
 */
export function filterProductsBySearchParams(
  initialProducts: BrakeChamber[],
  searchParams?: RawSearchParams
): BrakeChamber[] {
  let products = [...initialProducts];
  if (!searchParams) return products;

  const applyFilter = (
    paramVal: string | string[] | undefined,
    filterFn: (p: BrakeChamber, val: string) => boolean
  ) => {
    if (!paramVal) return;
    const values = (Array.isArray(paramVal) ? paramVal : [paramVal]).filter(Boolean);
    if (values.length === 0) return;
    products = products.filter((p) => values.some((v) => filterFn(p, v)));
  };

  applyFilter(searchParams.brand, (p, v) => {
    const vAliases = getBrandAliasTokens(v);
    const inCross = p.crossReferenceBrands?.some((b) => vAliases.includes(normalizeBrandToken(b)));
    const inOem = p.oemPartNumbers?.some((o) => doesOemBrandMatchSlug(o.brand, v));
    const inSlug = p.brandSlug ? vAliases.includes(normalizeBrandToken(p.brandSlug)) : false;
    return Boolean(inCross || inOem || inSlug);
  });

  applyFilter(searchParams.model, (p, v) => {
    if (!p.type) return false;
    const tLower = p.type.toLowerCase();
    const vLower = v.toLowerCase();
    return tLower === vLower || tLower.includes(vLower);
  });

  applyFilter(searchParams.strokeInch, (p, v) => p.strokeInch === v);
  applyFilter(searchParams.pushRodLength, (p, v) => p.pushRodLengthInch === v);
  applyFilter(searchParams.application, (p, v) => p.application === v);
  applyFilter(searchParams.categoryFilter, (p, v) => p.category === v);

  const filter = getSingleParam(searchParams.filter);
  if (filter === 'Standard') {
    products = products.filter((c) => c.strokeSize === 'Standard');
  } else if (filter === 'Long Stroke') {
    products = products.filter((c) => c.strokeSize === 'Long Stroke');
  } else if (filter === 'Piggyback Kit') {
    products = products.filter((c) => c.name.toLowerCase().includes('piggyback'));
  } else if (filter === 'Complete Assembly') {
    products = products.filter((c) => !c.name.toLowerCase().includes('piggyback'));
  } else if (filter) {
    const fLower = filter.toLowerCase();
    products = products.filter(
      (p) =>
        p.name?.toLowerCase().includes(fLower) ||
        p.type?.toLowerCase().includes(fLower) ||
        p.brakingMethod?.toLowerCase().includes(fLower)
    );
  }

  const q = getSingleParam(searchParams.q)?.trim().toLowerCase();
  if (q) {
    products = products.filter(
      (p) =>
        p.name?.toLowerCase().includes(q) ||
        p.type?.toLowerCase().includes(q) ||
        p.modelDesignation?.toLowerCase().includes(q) ||
        p.oemPartNumbers?.some((o) => o.partNumber?.toLowerCase().includes(q)) ||
        p.hiddenSearchTags?.some((t) => t.toLowerCase().includes(q))
    );
  }

  return products;
}

/**
 * Filter products by subcategory slug within a top-level category.
 */
export function filterSubCategoryProducts(
  allProducts: BrakeChamber[],
  baseCategory:
    | 'spring-brake-chambers'
    | 'service-brake-chambers'
    | 'air-disc-brake-actuators'
    | 'parts-and-kits',
  slug: string
): BrakeChamber[] {
  if (baseCategory === 'spring-brake-chambers') {
    const base = allProducts.filter((c) => c.category === 'Spring Brake');
    if (slug.includes('30-30') && !slug.includes('piggyback')) {
      return base.filter((c) => c.type === 'Type 30/30' && !c.name.toLowerCase().includes('piggyback'));
    }
    if (slug.includes('piggyback')) {
      return base.filter((c) => c.name.toLowerCase().includes('piggyback'));
    }
    if (slug.includes('24-30')) {
      return base.filter((c) => c.type === 'Type 24/30' || c.type === 'Type 24/24');
    }
    if (slug.includes('20-24')) {
      return base.filter((c) => ['Type 20/24', 'Type 20/20', 'Type 16/24'].includes(c.type));
    }
    if (slug.includes('36-36')) {
      return base.filter((c) => c.type === 'Type 36/36' || c.type === 'Type 30/36');
    }
    if (slug.includes('30-28')) {
      return base.filter((c) => ['Type 30/28', 'Type 30/24', 'Type 27/30', 'Type 27/24'].includes(c.type));
    }
    return base;
  }

  if (baseCategory === 'service-brake-chambers') {
    const base = allProducts.filter((c) => c.category === 'Service Brake');
    if (slug.includes('type-20')) return base.filter((c) => c.type.includes('Type 20'));
    if (slug.includes('type-30')) return base.filter((c) => c.type.includes('Type 30'));
    if (slug.includes('type-12-16-24')) {
      return base.filter((c) => c.type.includes('Type 12') || c.type.includes('Type 16') || c.type.includes('Type 24'));
    }
    if (slug.includes('welded-clevis')) return base.filter((c) => c.name.toLowerCase().includes('welded'));
    if (slug.includes('type-36')) return base.filter((c) => c.type.includes('Type 36'));
    return base;
  }

  if (baseCategory === 'air-disc-brake-actuators') {
    const base = allProducts.filter((c) => c.category === 'Air Disc Actuator');
    if (slug.includes('16-18')) return base.filter((c) => ['Type 14', 'Type 16', 'Type 18', 'Type 16/24'].includes(c.type));
    if (slug.includes('20-24')) return base.filter((c) => ['Type 20/24', 'Type 20'].includes(c.type));
    if (slug.includes('24-24')) return base.filter((c) => ['Type 24/24', 'Type 24/16', 'Type 24'].includes(c.type));
    if (slug.includes('24-30')) return base.filter((c) => ['Type 24/30', 'Type 30'].includes(c.type));
    return base;
  }

  const base = allProducts.filter((c) => c.category === 'Parts & Kits');
  if (slug === 'air-brake-chamber-rebuild-kits') {
    return base.filter((c) => c.name.toLowerCase().includes('kit') || c.name.toLowerCase().includes('rebuild') || c.type?.toLowerCase().includes('kit'));
  }
  if (slug === 'brake-chamber-diaphragms') {
    return base.filter((c) => c.name.toLowerCase().includes('diaphragm') || c.brakingMethod?.toLowerCase().includes('diaphragm'));
  }
  if (slug === 'brake-chamber-caging-bolts-tools') {
    return base.filter((c) => c.name.toLowerCase().includes('caging') || c.name.toLowerCase().includes('tool') || c.name.toLowerCase().includes('bolt'));
  }
  if (slug === 'brake-chamber-clamp-bands') {
    return base.filter((c) => c.name.toLowerCase().includes('clamp') || c.name.toLowerCase().includes('band'));
  }
  if (slug === 'automatic-manual-slack-adjusters') {
    return base.filter((c) => c.name.toLowerCase().includes('slack') || c.name.toLowerCase().includes('adjuster'));
  }
  if (slug === 'clevis-pins-slack-adjuster-hardware') {
    return base.filter((c) => c.name.toLowerCase().includes('clevis') || c.name.toLowerCase().includes('pin') || c.name.toLowerCase().includes('hardware'));
  }
  return base;
}

/**
 * Filter blog posts on the server by tab slug and optional q query.
 */
export function filterBlogPostsBySearchParams(
  posts: BlogPost[],
  searchParams?: RawSearchParams
): { activeCategory: BlogCategory; filteredPosts: BlogPost[] } {
  const tabSlug = getSingleParam(searchParams?.tab);
  const matchedTab = tabSlug ? BLOG_CATEGORIES.find((c) => c.slug === tabSlug) : undefined;
  const activeCategory: BlogCategory = matchedTab ? matchedTab.id : 'All';

  let filteredPosts = activeCategory === 'All'
    ? [...posts]
    : posts.filter((post) => post.category === activeCategory);

  const q = getSingleParam(searchParams?.q)?.trim().toLowerCase();
  if (q) {
    filteredPosts = filteredPosts.filter(
      (post) =>
        post.title?.toLowerCase().includes(q) ||
        post.excerpt?.toLowerCase().includes(q) ||
        post.category?.toLowerCase().includes(q)
    );
  }

  return { activeCategory, filteredPosts };
}
