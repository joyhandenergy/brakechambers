// Force rebuild to clear Next.js Turbopack cache
import React from 'react';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getProducts } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';
import { CANONICAL_OEM_BRAND_REDIRECTS, doesOemBrandMatchSlug, matchBrandChambers, normalizeBrandToken } from '@/lib/oemBrandMatching';

export const revalidate = 86400;
import ProductListCard from '@/features/products/components/ProductListCard';
import AccessoryListCard from '@/features/products/product-detail/AccessoryListCard';
import OEMCrossReferenceCard from '@/features/oem/components/OEMCrossReferenceCard';
import OEMSearchForm from '@/features/oem/components/OEMSearchForm';
import PageHeader from '@/components/layout/PageHeader';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import Card from '@/components/ui/Card';
import SectionHeader from '@/components/ui/SectionHeader';
import GlobalFAQAccordion from '@/components/ui/GlobalFAQAccordion';
import CrossReferenceMarquee from '@/components/ui/CrossReferenceMarquee';
import { SITE_ORGANIZATION_ID, SITE_URL, buildFaqJsonLd, buildItemListJsonLd } from '@/lib/structuredData';
import { Truck, ArrowLeft, ShieldCheck, Settings, CheckCircle2, ChevronRight, Zap } from 'lucide-react';

const OEM_BRANDS: Record<string, { name: string, type: string, desc: string }> = {
  'bendix': { name: 'Bendix', type: 'brand', desc: 'Direct aftermarket replacements for Bendix commercial air brake chambers.' },
  'meritor': { name: 'Meritor', type: 'brand', desc: 'Direct aftermarket replacements for Meritor commercial air brake chambers.' },
  'haldex': { name: 'Haldex', type: 'brand', desc: 'Direct aftermarket replacements for Haldex commercial air brake chambers.' },
  'wabco': { name: 'WABCO', type: 'brand', desc: 'Direct aftermarket replacements for WABCO commercial air brake chambers.' },
  'zf-wabco': { name: 'ZF / WABCO', type: 'brand', desc: 'Direct aftermarket replacements for ZF / WABCO commercial air brake chambers.' },
  'knorr-bremse': { name: 'Knorr-Bremse', type: 'brand', desc: 'Direct aftermarket replacements for Knorr-Bremse commercial air brake chambers.' },
  'sorl': { name: 'SORL Auto Parts', type: 'brand', desc: 'Direct aftermarket replacements for SORL Auto Parts commercial air brake chambers.' },
  'mgm': { name: 'MGM Brakes', type: 'brand', desc: 'Direct aftermarket replacements for MGM commercial air brake chambers.' },
  'automann': { name: 'Automann', type: 'brand', desc: 'Direct aftermarket replacements for Automann commercial air brake chambers.' },
  'dexter': { name: 'Dexter', type: 'brand', desc: 'Direct aftermarket replacements for Dexter commercial air brake chambers.' },
  'tse': { name: 'TSE', type: 'brand', desc: 'Direct aftermarket replacements for TSE commercial air brake chambers.' },
  'tse-brakes': { name: 'TSE Brakes', type: 'brand', desc: 'Direct aftermarket replacements for TSE Brakes commercial air brake chambers.' },

  // Truck Manufacturers
  'freightliner': { name: 'Freightliner', type: 'truck', desc: 'Direct aftermarket replacements for Freightliner truck air brake chambers.' },
  'peterbilt': { name: 'Peterbilt', type: 'truck', desc: 'Direct aftermarket replacements for Peterbilt truck air brake chambers.' },
  'kenworth': { name: 'Kenworth', type: 'truck', desc: 'Direct aftermarket replacements for Kenworth truck air brake chambers.' },
  'volvo-mack': { name: 'Volvo / Mack', type: 'truck', desc: 'Direct aftermarket replacements for Volvo and Mack truck air brake chambers.' },
  'navistar': { name: 'Navistar', type: 'truck', desc: 'Direct aftermarket replacements for Navistar / International truck air brake chambers.' },

  // European Truck Manufacturers
  'scania': { name: 'Scania', type: 'truck', desc: 'Direct aftermarket replacements for Scania truck air brake chambers.' },
  'man': { name: 'MAN', type: 'truck', desc: 'Direct aftermarket replacements for MAN truck air brake chambers.' },
  'mercedes-benz': { name: 'Mercedes-Benz Trucks', type: 'truck', desc: 'Direct aftermarket replacements for Mercedes-Benz truck air brake chambers.' },
  'daf': { name: 'DAF', type: 'truck', desc: 'Direct aftermarket replacements for DAF truck air brake chambers.' },
  'iveco': { name: 'Iveco', type: 'truck', desc: 'Direct aftermarket replacements for Iveco truck air brake chambers.' },

  // Asian & Commercial Truck Manufacturers
  'isuzu': { name: 'Isuzu', type: 'truck', desc: 'Direct aftermarket replacements for Isuzu truck air brake chambers.' },
  'hino': { name: 'Hino', type: 'truck', desc: 'Direct aftermarket replacements for Hino truck air brake chambers.' },
  'hino-isuzu': { name: 'Hino / Isuzu', type: 'truck', desc: 'Direct aftermarket replacements for Hino and Isuzu commercial truck air brake chambers.' },
  'fuso': { name: 'Fuso', type: 'truck', desc: 'Direct aftermarket replacements for Mitsubishi Fuso truck air brake chambers.' },
  'mitsubishi-fuso': { name: 'Mitsubishi Fuso', type: 'truck', desc: 'Direct aftermarket replacements for Mitsubishi Fuso truck air brake chambers.' },
  'nissan': { name: 'Nissan', type: 'truck', desc: 'Direct aftermarket replacements for Nissan commercial truck air brake chambers.' },
  'nissan-ud': { name: 'Nissan UD', type: 'truck', desc: 'Direct aftermarket replacements for Nissan UD diesel truck air brake chambers.' },
  'kamaz': { name: 'Kamaz', type: 'truck', desc: 'Direct aftermarket replacements for Kamaz commercial air brake chambers.' },
  'tayo-bc': { name: 'Tayo-BC', type: 'truck', desc: 'Direct aftermarket replacements for Tayo-BC commercial brake chambers.' },
  'dongfeng': { name: 'Dongfeng', type: 'truck', desc: 'Direct aftermarket replacements for Dongfeng truck air brake chambers.' },
  'tata': { name: 'Tata', type: 'truck', desc: 'Direct aftermarket replacements for Tata truck air brake chambers.' },

  // Axle, Suspension & Trailer Systems
  'bpw': { name: 'BPW', type: 'axle', desc: 'Direct aftermarket replacements for BPW trailer axle air brake chambers.' },
  'kenno': { name: 'KENNO', type: 'brand', desc: 'Direct aftermarket replacements for KENNO boss-mounted brake chambers.' },
  'hendrickson': { name: 'Hendrickson', type: 'axle', desc: 'Direct aftermarket replacements for Hendrickson axle and suspension air brake chambers.' },
  'saf-holland': { name: 'SAF-Holland', type: 'axle', desc: 'Direct aftermarket replacements for SAF-Holland axle and suspension air brake chambers.' },
  'dana': { name: 'Dana', type: 'axle', desc: 'Direct aftermarket replacements for Dana axle air brake chambers.' },
  'meritor-axles': { name: 'Meritor Axles', type: 'axle', desc: 'Direct aftermarket replacements for Meritor axle applications.' },
  'oem-interchange': { name: 'OEM Interchange', type: 'brand', desc: 'Direct aftermarket replacements for verified OEM commercial air brake part numbers.' },
  'generic-unbranded': { name: 'OEM Interchange', type: 'brand', desc: 'Direct aftermarket replacements for verified OEM commercial air brake part numbers.' }
};

function resolveBrandInfo(chambers: any[], canonicalBrandBase: string) {
  if (OEM_BRANDS[canonicalBrandBase]) return OEM_BRANDS[canonicalBrandBase];

  const matchedOem = chambers
    .flatMap((c: any) => c.oemPartNumbers || [])
    .find((oem: any) => oem?.brand && doesOemBrandMatchSlug(oem.brand, canonicalBrandBase));

  if (matchedOem?.brand) {
    return {
      name: matchedOem.brand,
      type: 'brand',
      desc: `Direct aftermarket replacements for ${matchedOem.brand} commercial air brake chambers.`,
    };
  }
  return null;
}

export async function generateStaticParams() {
  const chambers = await getProducts();
  const brandBases = new Set<string>(
    Object.keys(OEM_BRANDS).filter((slug) => !CANONICAL_OEM_BRAND_REDIRECTS[slug])
  );

  chambers.forEach((c) => {
    c.oemPartNumbers?.forEach((oem) => {
      if (!oem?.brand) return;
      const token = normalizeBrandToken(oem.brand);
      const canonical = CANONICAL_OEM_BRAND_REDIRECTS[token] || token;
      if (canonical) brandBases.add(canonical);
    });
  });

  const categories: Array<{ suffix: string; filter: string | null }> = [
    { suffix: '', filter: null },
    { suffix: '-spring-brake-chambers', filter: 'Spring Brake' },
    { suffix: '-service-brake-chambers', filter: 'Service Brake' },
    { suffix: '-air-disc-brake-actuators', filter: 'Air Disc Actuator' },
  ];

  const params: Array<{ brandSlug: string }> = [];
  brandBases.forEach((baseSlug) => {
    const info = resolveBrandInfo(chambers, baseSlug);
    if (!info) return;
    categories.forEach((cat) => {
      const hasProductMatch = matchBrandChambers(chambers, baseSlug, info.name, cat.filter).length > 0;
      const hasOemMatch = chambers.some(
        (c) =>
          (!cat.filter || c.category === cat.filter) &&
          c.oemPartNumbers?.some((oem) => doesOemBrandMatchSlug(oem.brand, baseSlug))
      );
      if (hasProductMatch || hasOemMatch) {
        params.push({ brandSlug: `${baseSlug}${cat.suffix}` });
      }
    });
  });

  return params;
}

export async function generateMetadata(
  props: { params: Promise<{ brandSlug: string }> }
): Promise<Metadata> {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const originalSlug = params.brandSlug;
  let brandSlug = originalSlug;
  let categoryFilter: 'Spring Brake' | 'Service Brake' | 'Air Disc Actuator' | null = null;
  let categorySuffix = '';
  let categoryNameForSeo = '';

  if (brandSlug.endsWith('-spring-brake-chambers')) {
    brandSlug = brandSlug.replace('-spring-brake-chambers', '');
    categoryFilter = 'Spring Brake';
    categorySuffix = '-spring-brake-chambers';
    categoryNameForSeo = 'Spring Brake Chambers';
  } else if (brandSlug.endsWith('-service-brake-chambers')) {
    brandSlug = brandSlug.replace('-service-brake-chambers', '');
    categoryFilter = 'Service Brake';
    categorySuffix = '-service-brake-chambers';
    categoryNameForSeo = 'Service Brake Chambers';
  } else if (brandSlug.endsWith('-air-disc-brake-actuators')) {
    brandSlug = brandSlug.replace('-air-disc-brake-actuators', '');
    categoryFilter = 'Air Disc Actuator';
    categorySuffix = '-air-disc-brake-actuators';
    categoryNameForSeo = 'Air Disc Brake Actuators';
  }

  const canonicalBrandBase = CANONICAL_OEM_BRAND_REDIRECTS[brandSlug] || brandSlug;
  const canonicalSlug = `${canonicalBrandBase}${categorySuffix}`;
  const brandInfo = resolveBrandInfo(BRAKE_CHAMBERS, canonicalBrandBase);

  if (!brandInfo) {
    return { title: 'OEM Brand Not Found', robots: { index: false, follow: true } };
  }

  const normalizedBrandName = brandInfo.name.toLowerCase();
  const matchedChambers = matchBrandChambers(BRAKE_CHAMBERS, canonicalBrandBase, brandInfo.name, categoryFilter);
  const hasAccessories = !categoryFilter && BRAKE_CHAMBERS.some(c => c.category === 'Parts & Kits' && (
    c.brandSlug === canonicalBrandBase ||
    c.name.toLowerCase().includes(normalizedBrandName) ||
    c.description?.toLowerCase().includes(normalizedBrandName)
  ));
  const hasOemParts = BRAKE_CHAMBERS.some(c =>
    (!categoryFilter || c.category === categoryFilter) &&
    c.oemPartNumbers?.some(oem => doesOemBrandMatchSlug(oem.brand, canonicalBrandBase))
  );
  const isEmptyBrandHub = matchedChambers.length === 0 && !hasAccessories && !hasOemParts;

  const titlePrefix = categoryNameForSeo ? `${brandInfo.name} ${categoryNameForSeo}` : `${brandInfo.name} Brake Chamber`;
  const shortBrand = brandInfo.name
    .replace('Mercedes-Benz Trucks', 'Mercedes')
    .replace('Mitsubishi Fuso', 'Fuso')
    .replace('SORL Auto Parts', 'SORL');
  const shortCategory = categoryNameForSeo
    .replace('Air Disc Brake Actuators', 'ADB Actuators')
    .replace('Spring Brake Chambers', 'Spring Brakes')
    .replace('Service Brake Chambers', 'Service Chambers');
  const titleCandidates = [
    `${titlePrefix} Cross Reference & Replacements | BRC`,
    `${titlePrefix.replace('Air Disc Brake Actuators', 'ADB Actuators')} Cross Reference | BRC`,
    categoryNameForSeo
      ? `${shortBrand} ${shortCategory} Cross Reference | BRC`
      : `${shortBrand} Brake Chamber Cross Reference | BRC`,
    categoryNameForSeo
      ? `${shortBrand} ${shortCategory} | BRC`
      : `${shortBrand} Brake Chambers | BRC`,
  ];
  const resolvedTitle = titleCandidates.find((t) => t.length <= 60) || titleCandidates[titleCandidates.length - 1];

  return buildPageMetadata({
    title: resolvedTitle,
    description: `Find exact aftermarket equivalents for ${brandInfo.name} ${categoryNameForSeo ? categoryNameForSeo.toLowerCase() : 'air brake chambers'}. View cross-reference data & factory-direct pricing.`,
    path: `/oem-cross-reference/${canonicalSlug}`,
    keywords: [`${brandInfo.name} ${categoryNameForSeo || 'Brake Chambers'}`, `${brandInfo.name} Cross Reference`, `${brandInfo.name} Interchange`, 'Direct Replacement', 'Aftermarket Air Brakes', 'Wholesale'],
    image: '/images/pageheaders/brc_crossreference.jpg',
    imageAlt: `${brandInfo.name} Brake Chamber Cross Reference`,
    noIndex: isEmptyBrandHub,
  });
}

export default async function OEMBrandPage(
  props: {
    params: Promise<{ brandSlug: string }>;
  }
) {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const originalSlug = params.brandSlug;

  let brandSlug = originalSlug;
  let categoryFilter: 'Spring Brake' | 'Service Brake' | 'Air Disc Actuator' | null = null;
  let categorySuffix = '';
  let categoryNameForSeo = '';

  if (brandSlug.endsWith('-spring-brake-chambers')) {
    brandSlug = brandSlug.replace('-spring-brake-chambers', '');
    categoryFilter = 'Spring Brake';
    categorySuffix = '-spring-brake-chambers';
    categoryNameForSeo = 'Spring Brake Chambers';
  } else if (brandSlug.endsWith('-service-brake-chambers')) {
    brandSlug = brandSlug.replace('-service-brake-chambers', '');
    categoryFilter = 'Service Brake';
    categorySuffix = '-service-brake-chambers';
    categoryNameForSeo = 'Service Brake Chambers';
  } else if (brandSlug.endsWith('-air-disc-brake-actuators')) {
    brandSlug = brandSlug.replace('-air-disc-brake-actuators', '');
    categoryFilter = 'Air Disc Actuator';
    categorySuffix = '-air-disc-brake-actuators';
    categoryNameForSeo = 'Air Disc Brake Actuators';
  }

  const redirectedBase = CANONICAL_OEM_BRAND_REDIRECTS[brandSlug];
  if (redirectedBase) {
    permanentRedirect(`/oem-cross-reference/${redirectedBase}${categorySuffix}`);
  }

  const brandInfo = resolveBrandInfo(BRAKE_CHAMBERS, brandSlug);
  if (!brandInfo) {
    notFound();
  }

  const normalizedBrandName = brandInfo.name.toLowerCase();
  const matchingChambers = matchBrandChambers(BRAKE_CHAMBERS, brandSlug, brandInfo.name, categoryFilter);

  const matchingAccessories = categoryFilter ? [] : BRAKE_CHAMBERS.filter(c => c.category === 'Parts & Kits' && (
    c.brandSlug === brandSlug ||
    c.name.toLowerCase().includes(normalizedBrandName) ||
    c.description?.toLowerCase().includes(normalizedBrandName)
  ));

  // Extract unique dedicated OEM part numbers matching this brand (including aliases like zf-wabco -> wabco)
  const uniqueOEMParts = new Map<string, { partNumber: string; categoryPath: string; canonicalBrandSlug: string }>();
  BRAKE_CHAMBERS.forEach(c => {
    if (categoryFilter && c.category !== categoryFilter) return;

    if (c.oemPartNumbers) {
      c.oemPartNumbers.forEach(oem => {
        if (doesOemBrandMatchSlug(oem.brand, brandSlug)) {
          const rawBrandSlug = normalizeBrandToken(oem.brand || 'oem-interchange');
          const canonicalBrandSlug = (rawBrandSlug === 'generic-unbranded' || !rawBrandSlug) ? 'oem-interchange' : rawBrandSlug;
          const oPartSlug = normalizeBrandToken(oem.partNumber);
          const categoryPath = c.category === 'Spring Brake'
            ? 'spring-brake-chambers'
            : c.category === 'Service Brake'
              ? 'service-brake-chambers'
              : c.category === 'Parts & Kits'
                ? 'parts-and-kits'
                : 'air-disc-brake-actuators';
          if (oPartSlug) {
            uniqueOEMParts.set(`${canonicalBrandSlug}:${oPartSlug}`, {
              partNumber: oem.partNumber,
              categoryPath,
              canonicalBrandSlug,
            });
          }
        }
      });
    }
  });
  const oemPartLinks = Array.from(uniqueOEMParts.entries());

  return (
    <div className="bg-slate-50 min-h-screen font-sans overflow-x-clip">
      <PageHeader
        title={`${brandInfo.name} ${categoryNameForSeo || 'Replacements'}`}
        description={`Consolidate your sourcing with our factory-direct aftermarket equivalents for ${brandInfo.name} ${categoryNameForSeo ? categoryNameForSeo.toLowerCase() : (brandInfo.type === 'truck' ? 'commercial vehicles' : brandInfo.type === 'axle' ? 'suspension applications' : 'air brakes')}. Identical fitment, zero modifications required, and significant cost savings for your fleet.`}
        badge="Direct Aftermarket Replacement"
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'Cross-Reference', href: '/oem-cross-reference' },
          { label: categoryNameForSeo ? `${brandInfo.name} ${categoryNameForSeo}` : brandInfo.name }
        ]}
      >
      </PageHeader>

      {/* OEM Search Tool Prominent Placement */}
      <section className="scroll-mt-32 lg:scroll-mt-40 relative z-20 -mt-12 lg:-mt-24 container mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl mb-16 lg:mb-24">
        <div className="w-full">
          <OEMSearchForm products={BRAKE_CHAMBERS} />
        </div>
      </section>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-[1920px]">
        <div className="flex flex-col-reverse lg:flex-row gap-8 lg:gap-12 mb-16 items-start">

          {/* Left Column: Trust & Engineering Proof (Sticky) */}
          <div className="w-full lg:w-1/3 flex flex-col gap-6 lg:sticky lg:top-32">
            <div className="bg-navy-900 border border-navy-800 shadow-xl overflow-hidden relative rounded-2xl">
              {/* Decorative circle top-right */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>
              
              <div className="p-6 md:p-8 relative z-10">
                <h2 className="text-xl font-extrabold text-white mb-6 flex items-center tracking-tight">
                  <Zap className="w-5 h-5 mr-3 text-amber-400 flex-shrink-0" />
                  Engineering Compatibility
                </h2>
                <ul className="space-y-5">
                  <li className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-white text-sm">Matching Stroke Lengths</h3>
                      <p className="text-sm text-navy-200 mt-1.5 leading-relaxed">Both Standard and Long Stroke variants exactly match {brandInfo.name} travel limits.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-white text-sm">Identical Port Angles</h3>
                      <p className="text-sm text-navy-200 mt-1.5 leading-relaxed">Drop-in replacement means no rerouting of airline hoses or modifying fittings.</p>
                    </div>
                  </li>
                  <li className="flex items-start">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 mr-3 shrink-0 mt-0.5" />
                    <div>
                      <h3 className="font-bold text-white text-sm">Mounting Hardware</h3>
                      <p className="text-sm text-navy-200 mt-1.5 leading-relaxed">Stud sizes, spacing, and clevis threads align perfectly with existing brackets.</p>
                    </div>
                  </li>
                </ul>
              </div>
            </div>

            <div className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden group hover:shadow-md hover:border-amber-200 transition-all">
              {/* Decorative circle top-right */}
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-500 ease-out"></div>

              <div className="relative z-10">
                <h2 className="text-lg font-extrabold text-navy-900 mb-2 leading-tight">Need a specific {brandInfo.name} part number?</h2>
                <p className="text-sm text-slate-600 mb-6 font-medium">If you can't find your exact part in our standard online catalog, our engineers can map it for you instantly.</p>
                <Link href="/contact" className="w-full inline-flex justify-center items-center bg-navy-900 text-white font-bold py-3.5 px-6 rounded-xl hover:bg-navy-800 hover:shadow-md transition-all duration-300 active:scale-[0.98]">
                  Request Part Mapping
                </Link>
              </div>
            </div>
          </div>

          {/* Right Column: Compatible Products */}
          <div className="w-full lg:w-2/3">
            <div className="mb-8 pb-5 border-b-2 border-slate-100">
              <h2 className="text-2xl md:text-3xl font-extrabold text-navy-900 tracking-tight">
                Top Replacements for <span className="text-amber-500">{brandInfo.name}</span>
              </h2>
              <p className="text-slate-500 mt-2">Showing direct aftermarket equivalents with identical specifications.</p>
              {!categoryFilter && (() => {
                const subCats = [
                  { category: 'Spring Brake', suffix: '-spring-brake-chambers', label: 'Spring Brakes' },
                  { category: 'Service Brake', suffix: '-service-brake-chambers', label: 'Service Chambers' },
                  { category: 'Air Disc Actuator', suffix: '-air-disc-brake-actuators', label: 'Air Disc Actuators' },
                ].filter((sc) =>
                  matchBrandChambers(BRAKE_CHAMBERS, brandSlug, brandInfo.name, sc.category).length > 0 ||
                  BRAKE_CHAMBERS.some((c) => c.category === sc.category && c.oemPartNumbers?.some((oem: any) => doesOemBrandMatchSlug(oem.brand, brandSlug)))
                );
                if (subCats.length === 0) return null;
                return (
                  <div className="flex flex-wrap gap-2 mt-4">
                    {subCats.map((sc) => (
                      <Link
                        key={sc.suffix}
                        href={`/oem-cross-reference/${brandSlug}${sc.suffix}`}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200 hover:border-amber-400 hover:text-amber-600 text-xs font-bold text-navy-900 transition-colors shadow-sm"
                      >
                        {brandInfo.name} {sc.label}
                      </Link>
                    ))}
                  </div>
                );
              })()}
            </div>

            {matchingChambers.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-12">
                {matchingChambers.slice(0, 8).map(chamber => (
                  <OEMCrossReferenceCard
                    key={chamber.slug}
                    product={chamber}
                    categoryPath={chamber.category === 'Spring Brake' ? 'spring-brake-chambers' : chamber.category === 'Service Brake' ? 'service-brake-chambers' : chamber.category === 'Parts & Kits' ? 'parts-and-kits' : 'air-disc-brake-actuators'}
                    brandSlug={brandSlug}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-white p-8 rounded-xl border border-slate-200 text-center mb-12">
                <p className="text-slate-600 mb-4">No direct chamber cross-references currently mapped online for {brandInfo.name}.</p>
                <Link href="/contact" className="text-[#FFB000] font-bold hover:underline">Contact our engineering team for custom matching.</Link>
              </div>
            )}

            {matchingChambers.length > 8 && (() => {
              const targetPath = categoryFilter
                ? (categoryFilter === 'Service Brake'
                    ? 'service-brake-chambers'
                    : categoryFilter === 'Air Disc Actuator'
                      ? 'air-disc-brake-actuators'
                      : 'spring-brake-chambers')
                : 'products';
              return (
                <div className="text-center mb-12">
                  <Link href={`/${targetPath}?brand=${encodeURIComponent(brandInfo.name)}`} className="inline-flex items-center font-bold text-navy-600 hover:text-[#FFB000] transition-colors">
                    View all {matchingChambers.length} compatible chambers <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
                </div>
              );
            })()}

            {oemPartLinks.length > 0 && (
              <>
                <div className="mb-8 pb-5 border-b-2 border-slate-100 mt-12">
                  <h2 className="text-xl md:text-2xl font-extrabold text-navy-900 tracking-tight">
                    Individual <span className="text-amber-500">{brandInfo.name}</span> Part Numbers
                  </h2>
                  <p className="text-slate-500 mt-2 text-sm">Select a specific OEM part number to view its direct BRC equivalent.</p>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6 gap-4 mb-12">
                  {oemPartLinks.map(([partKey, partData]) => {
                    const partSlug = normalizeBrandToken(partData.partNumber);
                    return (
                      <Link
                        key={partKey}
                        href={`/oem-cross-reference/${partData.canonicalBrandSlug}/${partSlug}`}
                        className="bg-white border border-slate-200 hover:border-amber-400 hover:shadow-md p-4 rounded-xl text-center transition-all group"
                      >
                        <div className="font-mono font-bold text-navy-900 group-hover:text-amber-600">{partData.partNumber}</div>
                        <div className="text-xs text-slate-500 mt-1">View Replacement</div>
                      </Link>
                    );
                  })}
                </div>
              </>
            )}

            {matchingAccessories.length > 0 && (
              <>
                <div className="mb-8 pb-5 border-b-2 border-slate-100 mt-8">
                  <h2 className="text-xl md:text-2xl font-extrabold text-navy-900 tracking-tight">
                    Compatible Accessories & Hardware
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
                  {matchingAccessories.slice(0, 4).map(accessory => (
                    <AccessoryListCard
                      key={accessory.slug}
                      product={accessory}
                      categoryPath="parts-and-kits"
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Programmatic SEO Text Block & FAQ */}
        <section className="py-16 md:py-24 bg-white border-t border-slate-200 mt-16">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
            <SectionHeader
              title={`Why cross-reference ${brandInfo.name} ${categoryNameForSeo ? categoryNameForSeo.toLowerCase() : 'brake chambers'}?`}
              accentColor="amber"
            />

            <div className="prose prose-lg prose-slate text-slate-600 max-w-none mt-10 mb-16">
              <p className="mb-4">
                When replacing <strong>{brandInfo.name}</strong> {categoryNameForSeo ? categoryNameForSeo.toLowerCase() : 'air brake components'}, fleet managers often face high markup costs associated with brand-name packaging. BRC Brake Chambers provides a factory-direct aftermarket alternative that matches or exceeds original equipment specifications.
              </p>
              <p className="mb-4">
                Our {brandInfo.type === 'truck' ? 'commercial vehicle' : brandInfo.type === 'axle' ? 'suspension' : 'heavy-duty'} {categoryNameForSeo ? categoryNameForSeo.toLowerCase() : 'brake chambers'} are engineered to act as exact drop-in replacements for <strong>{brandInfo.name}</strong> setups. This means identical pushrod lengths, matching port angles, and standardized mounting hardware—requiring absolutely zero modifications during installation.
              </p>
              <p>
                By utilizing our <strong>{brandInfo.name} interchange</strong> database, you ensure regulatory compliance (FMVSS-121) while significantly reducing your maintenance overhead. All recommended cross-references have undergone 1-million cycle life testing and rigorous 100% pneumatic leak checks.
              </p>
            </div>

            <SectionHeader
              title="Frequently Asked Questions"
              accentColor="navy"
            />

            <div className="mt-8">
              <GlobalFAQAccordion faqs={[
                {
                  q: `Are BRC chambers exact replacements for ${brandInfo.name}?`,
                  a: `Yes, BRC aftermarket chambers are engineered as exact drop-in replacements for ${brandInfo.name} equipment, featuring identical mounting hardware, port angles, and pushrod lengths.`
                },
                {
                  q: `Will using aftermarket parts void my ${brandInfo.name} warranty?`,
                  a: "Under the Magnuson-Moss Warranty Act, it is illegal to void a warranty simply for using a high-quality aftermarket replacement part, unless they can prove the part caused the failure."
                },
                {
                  q: "How accurate is the cross-reference mapping?",
                  a: "Our database is verified against manufacturer catalogs. If you have any doubts, our engineering team can manually confirm the exact cross-reference before you place an order."
                }
              ]} />
            </div>
          </div>
        </section>

        <CrossReferenceMarquee filterBrand={brandInfo.name} />

        <BreadcrumbSchema
          items={[
            { name: 'OEM Cross-Reference', item: '/oem-cross-reference' },
            { name: categoryNameForSeo ? `${brandInfo.name} ${categoryNameForSeo}` : brandInfo.name },
          ]}
        />

        {/* JSON-LD Schema */}
        <script type="application/ld+json" dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "CollectionPage",
              "name": `${brandInfo.name} ${categoryNameForSeo || 'Brake Chamber'} Replacements`,
              "description": brandInfo.desc,
              "url": `${SITE_URL}/oem-cross-reference/${originalSlug}`,
              "publisher": {
                "@id": SITE_ORGANIZATION_ID
              }
            },
            buildItemListJsonLd(
              `${brandInfo.name} ${categoryNameForSeo || 'Brake Chamber'} Replacements`,
              brandInfo.desc,
              [...matchingChambers, ...matchingAccessories].map((item) => {
                const seg =
                  item.category === 'Spring Brake'
                    ? 'spring-brake-chambers'
                    : item.category === 'Service Brake'
                      ? 'service-brake-chambers'
                      : item.category === 'Air Disc Actuator'
                        ? 'air-disc-brake-actuators'
                        : 'parts-and-kits';
                return {
                  name: item.name,
                  url: `${SITE_URL}/${seg}/${item.slug}`,
                };
              }),
              `${SITE_URL}/oem-cross-reference/${originalSlug}`
            ),
            buildFaqJsonLd([
              {
                q: `Are BRC chambers exact replacements for ${brandInfo.name}?`,
                a: `Yes, BRC aftermarket chambers are engineered as exact drop-in replacements for ${brandInfo.name} equipment, featuring identical mounting hardware, port angles, and pushrod lengths.`
              },
              {
                q: `Will using aftermarket parts void my ${brandInfo.name} warranty?`,
                a: "Under the Magnuson-Moss Warranty Act, it is illegal to void a warranty simply for using a high-quality aftermarket replacement part, unless they can prove the part caused the failure."
              },
              {
                q: "How accurate is the cross-reference mapping?",
                a: "Our database is verified against manufacturer catalogs. If you have any doubts, our engineering team can manually confirm the exact cross-reference before you place an order."
              }
            ])
          ].filter(Boolean))
        }} />
      </div>
    </div>
  );
}
