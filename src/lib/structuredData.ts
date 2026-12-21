import { getDefaultProductImage } from '@/sanity/queries';

export const SITE_URL = 'https://www.brakechambers.com';
export const SITE_ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const SITE_WEBSITE_ID = `${SITE_URL}/#website`;

export interface FaqJsonLdItem {
  q: string;
  a: string;
}

export interface ProductJsonLdOptions {
  product: any;
  categoryPath: string;
  categoryName?: string;
  url?: string;
  nameOverride?: string;
  descriptionOverride?: string;
  mpnOverride?: string;
  defaultPrice?: string;
}

function resolveAbsoluteImageUrl(img?: string, fallbackCategory?: string): string {
  const src = img || getDefaultProductImage(fallbackCategory);
  if (src.startsWith('http://') || src.startsWith('https://')) {
    return src;
  }
  return `${SITE_URL}${src.startsWith('/') ? '' : '/'}${src}`;
}

/**
 * Global Organization + WebSite JSON-LD graph for root layout entity linking and Sitelinks Searchbox.
 */
export function buildGlobalGraphJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': SITE_ORGANIZATION_ID,
        name: 'BRC Brake Chambers',
        legalName: 'Zhejiang GAP Auto Parts Co., Ltd.',
        url: SITE_URL,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE_URL}/images/logo-brc.png`,
        },
        image: `${SITE_URL}/images/hero_image1.jpg`,
        description:
          'Direct IATF 16949-aligned manufacturer of commercial vehicle air brake chambers, 30/30 spring brakes, service chambers, air disc brake actuators, and OEM cross-reference replacements.',
        foundingDate: '2005',
        email: 'sales@brakechambers.com',
        telephone: '+86-133-9585-6758',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Block 3, No 55 Tianyang Rd, Fengqiao',
          addressLocality: 'Zhuji',
          addressRegion: 'Zhejiang',
          postalCode: '311811',
          addressCountry: 'CN',
        },
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: '+86-133-9585-6758',
          contactType: 'sales',
          email: 'sales@brakechambers.com',
          availableLanguage: ['English', 'Chinese'],
        },
        knowsAbout: [
          'Commercial Vehicle Air Brake Chambers',
          'Spring Brake Chambers',
          'Service Brake Chambers',
          'Air Disc Brake Actuators',
          'FMVSS 121 Compliance',
          'OEM Brake Chamber Cross Reference',
        ],
        sameAs: [
          'https://www.facebook.com/profile.php?id=61594923702878',
          'https://www.instagram.com/brakechambers',
          'https://www.youtube.com/@BrakeChambers',
          'https://www.tiktok.com/@brakechambers',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': SITE_WEBSITE_ID,
        name: 'BRC Brake Chambers',
        url: SITE_URL,
        publisher: {
          '@id': SITE_ORGANIZATION_ID,
        },
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: `${SITE_URL}/products?q={search_term_string}`,
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };
}

/**
 * Enriched Product JSON-LD builder with engineering properties and OEM cross-references for SEO, GEO, and AIO.
 */
export function buildProductJsonLd({
  product,
  categoryPath,
  categoryName,
  url,
  nameOverride,
  descriptionOverride,
  mpnOverride,
  defaultPrice = '29.99',
}: ProductJsonLdOptions) {
  const plainDescription =
    descriptionOverride ||
    (typeof product.description === 'string'
      ? product.description.replace(/<[^>]+>/g, '').trim()
      : `${product.name} manufactured by BRC. High quality commercial brake chamber tested to IATF 16949 standards.`);

  const rawImages: string[] =
    Array.isArray(product.galleryUrls) && product.galleryUrls.length > 0
      ? product.galleryUrls
      : [product.imageUrl || getDefaultProductImage(product.category)];

  const images = rawImages.map((img) => resolveAbsoluteImageUrl(img, product.category));
  const canonicalUrl = url || `${SITE_URL}/${categoryPath}/${product.slug}`;
  const specs = product.specifications || {};

  const specPairs: Array<[string, string | undefined]> = [
    ['Chamber Type', product.type],
    ['Stroke Classification', product.strokeSize],
    ['Stroke Length', specs.strokeMetric || product.strokeInch],
    ['Pushrod Length', specs.pushrodLengthMetric || specs.pushRodLength || product.pushRodLengthInch],
    ['Mounting Bolt Spacing', specs.mountingBoltSpacing],
    ['Mounting Stud Thread', specs.mountingStudThread],
    ['Air Port Thread Size', specs.inletPortThreadSize || specs.portSize],
    ['Port Angle', specs.portAngle],
    ['Max Operating Pressure', specs.maxOperatingPressure],
    ['Operating Temperature', specs.operatingTemperature],
    ['Material', product.material],
    ['Application', product.application],
  ];

  const additionalProperty = specPairs
    .filter(([, value]) => Boolean(value && String(value).trim()))
    .map(([name, value]) => ({
      '@type': 'PropertyValue',
      name,
      value: String(value).trim(),
    }));

  if (Array.isArray(product.oemPartNumbers) && product.oemPartNumbers.length > 0) {
    const oemList = product.oemPartNumbers
      .slice(0, 25)
      .map((o: any) => `${o.brand} ${o.partNumber}`.trim())
      .filter(Boolean)
      .join(', ');
    if (oemList) {
      additionalProperty.push({
        '@type': 'PropertyValue',
        name: 'OEM Cross-Reference Numbers',
        value: oemList,
      });
    }
  }

  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    '@id': `${canonicalUrl}#product`,
    name: nameOverride || product.name,
    image: images,
    description: plainDescription,
    sku: product.slug,
    mpn: mpnOverride || product.modelDesignation || product.slug,
    brand: {
      '@type': 'Brand',
      name: 'BRC Brake Chambers',
    },
    manufacturer: {
      '@id': SITE_ORGANIZATION_ID,
    },
    category: product.category || categoryName,
    ...(additionalProperty.length > 0 ? { additionalProperty } : {}),
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'USD',
      price: Number(product.priceUSD) > 0 ? String(product.priceUSD) : defaultPrice,
      priceValidUntil: '2028-12-31',
      itemCondition: 'https://schema.org/NewCondition',
      availability: 'https://schema.org/InStock',
      seller: {
        '@id': SITE_ORGANIZATION_ID,
      },
    },
  };
}

/**
 * Generates Schema.org FAQPage JSON-LD from visible plain-text question/answer pairs for AEO.
 */
export function buildFaqJsonLd(faqs: FaqJsonLdItem[]) {
  const cleanFaqs = faqs.filter((f) => f.q?.trim() && f.a?.trim());
  if (cleanFaqs.length === 0) return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: cleanFaqs.map((faq) => ({
      '@type': 'Question',
      name: faq.q.trim(),
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.a.trim(),
      },
    })),
  };
}

/**
 * Generates Schema.org ItemList JSON-LD for hub and category pages.
 */
export function buildItemListJsonLd(
  name: string,
  description: string,
  items: Array<{ name: string; url: string }>,
  url?: string
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    description,
    ...(url ? { url } : {}),
    numberOfItems: items.length,
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      url: item.url,
    })),
  };
}
