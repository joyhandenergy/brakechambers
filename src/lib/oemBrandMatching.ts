import type { BrakeChamber } from '@/types';

const OEM_BRAND_ALIAS_GROUPS: Record<string, string[]> = {
  bendix: ['bendix'],
  meritor: ['meritor', 'meritor-axles', 'rockwell'],
  'meritor-axles': ['meritor-axles', 'meritor'],
  haldex: ['haldex'],
  wabco: ['wabco', 'zf-wabco', 'zf', 'wabco-air-brakes'],
  'zf-wabco': ['wabco', 'zf-wabco', 'zf'],
  'knorr-bremse': ['knorr-bremse', 'knorr'],
  mgm: ['mgm', 'mgm-brakes'],
  tse: ['tse', 'tse-brakes'],
  'tse-brakes': ['tse-brakes', 'tse'],
  sorl: ['sorl', 'sorl-auto-parts'],
  automann: ['automann'],
  dexter: ['dexter'],
  fuso: ['mitsubishi-fuso', 'fuso'],
  'mitsubishi-fuso': ['mitsubishi-fuso', 'fuso'],
  hino: ['hino'],
  isuzu: ['isuzu'],
  'hino-isuzu': ['hino-isuzu'],
  nissan: ['nissan'],
  'nissan-ud': ['nissan-ud'],
  'mercedes-benz': ['mercedes-benz', 'mercedes-benz-trucks'],
  man: ['man'],
  kamaz: ['kamaz'],
  'tayo-bc': ['tayo-bc'],
  kenno: ['kenno'],
  bpw: ['bpw'],
  'oem-interchange': ['oem-interchange', 'generic-unbranded', 'oem'],
  'generic-unbranded': ['oem-interchange', 'generic-unbranded', 'oem'],
};

export const CANONICAL_OEM_BRAND_REDIRECTS: Record<string, string> = {
  'zf-wabco': 'wabco',
  'tse-brakes': 'tse',
  fuso: 'mitsubishi-fuso',
  'generic-unbranded': 'oem-interchange',
};

export function normalizeBrandToken(raw?: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getCanonicalOemBrandSlug(rawBrand?: string): string {
  const token = normalizeBrandToken(rawBrand || 'oem-interchange') || 'oem-interchange';
  return CANONICAL_OEM_BRAND_REDIRECTS[token] || token;
}

export function getBrandAliasTokens(brandSlug: string): string[] {
  const normalized = normalizeBrandToken(brandSlug);
  const aliases = OEM_BRAND_ALIAS_GROUPS[normalized] || [normalized];
  return Array.from(new Set([normalized, ...aliases]));
}

const VEHICLE_SPECIFIC_BRAND_SLUGS = new Set([
  'isuzu', 'hino', 'hino-isuzu', 'fuso', 'mitsubishi-fuso',
  'nissan', 'nissan-ud', 'kamaz', 'tayo-bc', 'man', 'mercedes-benz',
]);

export function doesOemBrandMatchSlug(oemBrand: string | undefined, targetBrandSlug: string): boolean {
  const token = normalizeBrandToken(oemBrand || 'oem-interchange') || 'oem-interchange';
  const normalizedToken = token === 'generic-unbranded' ? 'oem-interchange' : token;
  const aliases = getBrandAliasTokens(targetBrandSlug);
  return aliases.includes(normalizedToken);
}

export function getMatchingOemPartsForBrand(product: BrakeChamber, brandSlug: string) {
  return (product.oemPartNumbers || []).filter((oem) => doesOemBrandMatchSlug(oem.brand, brandSlug));
}

/**
 * Computes brand-specific product matches, strictly prioritizing products that
 * carry direct mapped OEM part numbers for the requested brand over broad
 * multi-brand `crossReferenceBrands` tags.
 */
export function matchBrandChambers(
  chambers: BrakeChamber[],
  brandSlug: string,
  brandName: string,
  categoryFilter?: string | null
): BrakeChamber[] {
  const aliases = getBrandAliasTokens(brandSlug);
  const normalizedBrandName = brandName.toLowerCase();

  // Tier 1: Direct brandSlug or verified OEM part numbers on the product
  let exactMatches = chambers.filter((c) => {
    if (c.brandSlug && aliases.includes(normalizeBrandToken(c.brandSlug))) return true;
    return getMatchingOemPartsForBrand(c, brandSlug).length > 0;
  });

  if (categoryFilter) {
    exactMatches = exactMatches.filter((c) => c.category === categoryFilter);
  }

  // Sort exact matches: more matching OEM part numbers + standard models first
  exactMatches.sort((a, b) => {
    const countDiff =
      getMatchingOemPartsForBrand(b, brandSlug).length -
      getMatchingOemPartsForBrand(a, brandSlug).length;
    if (countDiff !== 0) return countDiff;
    return a.name.localeCompare(b.name);
  });

  if (exactMatches.length > 0) {
    return exactMatches;
  }

  // Tier 2 fallback (only when a brand has 0 exact OEM SKUs mapped yet, e.g. Meritor/TSE):
  // Exclude unrelated vehicle-specific Japanese/Russian trucks and Air-Hydraulic RAM units unless querying them directly.
  const allowSpecialized = VEHICLE_SPECIFIC_BRAND_SLUGS.has(normalizeBrandToken(brandSlug));
  const fallbackMatches = chambers.filter((c) => {
    if (categoryFilter && c.category !== categoryFilter) return false;
    if (!allowSpecialized && (/^(?:ram|cw|ud|fv|10pc|10pd|hino)/i.test(c.slug) || /isuzu|hino|fuso|nissan|kamaz|tayo|air-hydraulic/i.test(c.name))) {
      return false;
    }
    const hasCross = c.crossReferenceBrands?.some((b) => {
      const bLower = b.toLowerCase();
      const bTok = normalizeBrandToken(b);
      return (
        aliases.includes(bTok) ||
        bLower.includes(normalizedBrandName) ||
        normalizedBrandName.includes(bLower)
      );
    });
    const hasDesc = aliases.some((a) => c.description?.toLowerCase().includes(a.replace(/-/g, ' '))) ||
      Boolean(c.description?.toLowerCase().includes(normalizedBrandName));
    return Boolean(hasCross || hasDesc);
  });

  // Sort Type 30/30 and MGM/Haldex style heavy-duty standard chambers first
  fallbackMatches.sort((a, b) => {
    const score = (c: BrakeChamber) => {
      let s = 0;
      if (/30\/30|3030/.test(c.name)) s += 4;
      else if (/24\/30|2430|t30|type 30/i.test(c.name)) s += 3;
      else if (/24\/24|type 24/i.test(c.name)) s += 2;
      if (/mgm|standard|long-stroke/i.test(c.name)) s += 1;
      return s;
    };
    const diff = score(b) - score(a);
    return diff !== 0 ? diff : a.name.localeCompare(b.name);
  });

  return fallbackMatches;
}
