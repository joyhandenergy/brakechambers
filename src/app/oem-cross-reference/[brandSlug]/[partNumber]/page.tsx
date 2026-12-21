import React from 'react';
import Link from 'next/link';
import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getProducts } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';
import { doesOemBrandMatchSlug, getCanonicalOemBrandSlug, normalizeBrandToken } from '@/lib/oemBrandMatching';

export const revalidate = 86400;
import ProductListCard from '@/features/products/components/ProductListCard';
import PageHeader from '@/components/layout/PageHeader';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import CrossReferenceMarquee from '@/components/ui/CrossReferenceMarquee';
import GlobalFAQAccordion from '@/components/ui/GlobalFAQAccordion';
import { SITE_URL, buildFaqJsonLd, buildProductJsonLd } from '@/lib/structuredData';
import { CheckCircle2, CheckCircle, ShieldCheck, ArrowRight, Settings2, Replace, BadgeCheck } from 'lucide-react';

export async function generateStaticParams() {
  const BRAKE_CHAMBERS = await getProducts();
  const seen = new Set<string>();
  const params: { brandSlug: string; partNumber: string }[] = [];

  BRAKE_CHAMBERS.forEach((chamber) => {
    if (chamber.oemPartNumbers) {
      chamber.oemPartNumbers.forEach((oem) => {
        const brandSlug = getCanonicalOemBrandSlug(oem.brand);
        const partNumber = normalizeBrandToken(oem.partNumber);
        if (!brandSlug || !partNumber) return;
        const key = `${brandSlug}:${partNumber}`;
        if (!seen.has(key)) {
          seen.add(key);
          params.push({ brandSlug, partNumber });
        }
      });
    }
  });

  return params;
}

function normalizeSlugToken(val: string): string {
  return val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function getCategoryPath(category: string): string {
  if (category === 'Spring Brake') return 'spring-brake-chambers';
  if (category === 'Service Brake') return 'service-brake-chambers';
  if (category === 'Air Disc Actuator') return 'air-disc-brake-actuators';
  if (category === 'Parts & Kits') return 'parts-and-kits';
  return 'products';
}

function findOemMatch(chambers: any[], brandSlug: string, partSlug: string) {
  const cleanReqPart = partSlug.replace(/[^a-z0-9]/gi, '').toLowerCase();

  for (const chamber of chambers) {
    const match = chamber.oemPartNumbers?.find((oem: any) => {
      const oPartSlug = normalizeSlugToken(oem.partNumber);
      const cleanDbPart = oem.partNumber.replace(/[^a-z0-9]/gi, '').toLowerCase();
      return doesOemBrandMatchSlug(oem.brand, brandSlug) && (oPartSlug === partSlug || cleanDbPart === cleanReqPart);
    });
    if (match) return { matchedChamber: chamber, oemOriginalBrand: match.brand, oemOriginalPart: match.partNumber };
  }

  for (const chamber of chambers) {
    const match = chamber.oemPartNumbers?.find((oem: any) => {
      const oPartSlug = normalizeSlugToken(oem.partNumber);
      const cleanDbPart = oem.partNumber.replace(/[^a-z0-9]/gi, '').toLowerCase();
      return oPartSlug === partSlug || cleanDbPart === cleanReqPart;
    });
    if (match) return { matchedChamber: chamber, oemOriginalBrand: match.brand, oemOriginalPart: match.partNumber };
  }

  for (const chamber of chambers) {
    const tagMatch = chamber.hiddenSearchTags?.find(
      (tag: string) => tag.replace(/[^a-z0-9]/gi, '').toLowerCase() === cleanReqPart
    );
    if (tagMatch) {
      return {
        matchedChamber: chamber,
        oemOriginalBrand: chamber.crossReferenceBrands?.[0] || 'OEM Interchange',
        oemOriginalPart: tagMatch,
      };
    }
  }

  return null;
}

function buildCompactOemTitle(brand: string, part: string, isGeneric: boolean): string {
  const shortBrand = brand
    .replace(/Mitsubishi Fuso/i, 'Fuso')
    .replace(/Mercedes-Benz/i, 'Mercedes')
    .replace(/Hino\s*\/\s*Isuzu/i, 'Hino/Isuzu')
    .replace(/ZF\s*\/\s*WABCO/i, 'WABCO')
    .trim();

  const candidates = isGeneric
    ? [
        `OEM ${part} Brake Chamber Replacement | BRC`,
        `OEM ${part} Brake Chamber Equivalent | BRC`,
        `OEM #${part} Brake Chamber | BRC`,
        `OEM ${part} Equivalent | BRC`,
      ]
    : [
        `${brand} ${part} Brake Chamber Replacement | BRC`,
        `${shortBrand} ${part} Brake Chamber Replacement | BRC`,
        `${shortBrand} ${part} Brake Chamber | BRC`,
        `${shortBrand} ${part} Replacement | BRC`,
        `${shortBrand} ${part} | BRC`,
      ];

  return candidates.find((t) => t.length <= 60) || candidates[candidates.length - 1];
}

export async function generateMetadata(
  props: { params: Promise<{ brandSlug: string, partNumber: string }> }
): Promise<Metadata> {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const resolved = findOemMatch(BRAKE_CHAMBERS, params.brandSlug, params.partNumber);

  const isGeneric =
    params.brandSlug.includes('generic') ||
    params.brandSlug.includes('unbranded') ||
    params.brandSlug.includes('oem-interchange') ||
    Boolean(resolved?.oemOriginalBrand?.toLowerCase().includes('oem interchange'));

  const displayBrand = resolved?.oemOriginalBrand || (isGeneric ? 'OEM' : params.brandSlug.replace(/-/g, ' ').toUpperCase());
  const displayPart = resolved?.oemOriginalPart || params.partNumber.toUpperCase();
  const strippedPart = displayPart.replace(/[^a-z0-9]/gi, '').toUpperCase();
  const altPartText = strippedPart && strippedPart !== displayPart.toUpperCase() ? ` (${strippedPart})` : '';

  const title = buildCompactOemTitle(displayBrand, displayPart, isGeneric);
  const description = isGeneric
    ? `Direct 1:1 aftermarket brake chamber replacement for OEM part # ${displayPart}${altPartText}. Verified fit, form, and function.`
    : `Direct 1:1 aftermarket replacement for ${displayBrand} ${displayPart}${altPartText} brake chamber. Verified OEM fitment & factory pricing.`;

  const canonicalBrandSlug = getCanonicalOemBrandSlug(resolved?.oemOriginalBrand || params.brandSlug);
  const canonicalPartSlug = normalizeBrandToken(resolved?.oemOriginalPart || params.partNumber);

  return buildPageMetadata({
    title,
    description,
    path: `/oem-cross-reference/${canonicalBrandSlug}/${canonicalPartSlug}`,
    keywords: Array.from(new Set([
      `${displayPart} brake chamber`,
      `${displayPart} replacement`,
      ...(strippedPart ? [`${strippedPart} brake chamber`, `${strippedPart} replacement`] : []),
      `${displayBrand} ${displayPart}`,
      'OEM Interchange',
      'Aftermarket Brake Chamber',
    ])),
    image: resolved?.matchedChamber?.galleryUrls?.[0] || resolved?.matchedChamber?.imageUrl || '/images/pageheaders/brc_crossreference.jpg',
    imageAlt: `Part ${displayPart} Replacement Brake Chamber`,
  });
}

export default async function OEMPartNumberPage(
  props: { params: Promise<{ brandSlug: string, partNumber: string }> }
) {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const resolved = findOemMatch(BRAKE_CHAMBERS, params.brandSlug, params.partNumber);

  if (!resolved) {
    notFound();
  }

  const { matchedChamber, oemOriginalBrand, oemOriginalPart } = resolved;
  const canonicalBrandSlug = getCanonicalOemBrandSlug(oemOriginalBrand);
  const canonicalPartSlug = normalizeBrandToken(oemOriginalPart);
  if (params.brandSlug !== canonicalBrandSlug || params.partNumber !== canonicalPartSlug) {
    permanentRedirect(`/oem-cross-reference/${canonicalBrandSlug}/${canonicalPartSlug}`);
  }

  const isGeneric = 
    !oemOriginalBrand || 
    oemOriginalBrand.toLowerCase().includes('generic') || 
    oemOriginalBrand.toLowerCase().includes('unbranded') ||
    oemOriginalBrand.toLowerCase() === 'oem interchange' ||
    params.brandSlug === 'generic-unbranded' ||
    params.brandSlug === 'oem-interchange';

  const categoryPath = getCategoryPath(matchedChamber.category);
  const canonicalUrl = `${SITE_URL}/oem-cross-reference/${canonicalBrandSlug}/${canonicalPartSlug}`;
  const productJsonLd = buildProductJsonLd({
    product: matchedChamber,
    categoryPath,
    url: canonicalUrl,
    nameOverride: `${matchedChamber.name} (Direct Replacement for OEM ${oemOriginalPart})`,
    descriptionOverride: `Direct 1:1 aftermarket replacement for ${isGeneric ? `OEM brake chamber part number ${oemOriginalPart}` : `${oemOriginalBrand} brake chamber part number ${oemOriginalPart}`}. Guaranteed fit, form, and function.`,
    mpnOverride: oemOriginalPart,
    defaultPrice: '45.00',
  });
  const oemFaqs = [
    {
      q: `What is the BRC replacement for ${isGeneric ? `OEM #${oemOriginalPart}` : `${oemOriginalBrand} ${oemOriginalPart}`}?`,
      a: `The BRC ${matchedChamber.name} (${matchedChamber.type}, ${matchedChamber.strokeSize}) is a verified 1:1 direct-fit replacement for ${isGeneric ? `OEM part ${oemOriginalPart}` : `${oemOriginalBrand} ${oemOriginalPart}`} with matching mounting studs, ports, and pushrod geometry.`,
    },
    {
      q: `Does ${matchedChamber.name} require bracket or airline modifications to replace ${oemOriginalPart}?`,
      a: `No. It features matching bolt spacing (${matchedChamber.specifications?.mountingBoltSpacing || 'OEM standard'}) and inlet port threads (${matchedChamber.specifications?.inletPortThreadSize || matchedChamber.specifications?.portSize || 'OEM standard'}) for drop-in installation.`,
    },
  ];
  const oemFaqJsonLd = buildFaqJsonLd(oemFaqs);

  return (
    <div className="bg-slate-50 min-h-screen pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(oemFaqJsonLd ? [productJsonLd, oemFaqJsonLd] : productJsonLd),
        }}
      />
      <BreadcrumbSchema
        items={[
          { name: 'OEM Cross-Reference', item: '/oem-cross-reference' },
          ...(isGeneric
            ? [{ name: 'Interchange Database', item: '/oem-cross-reference/database' }]
            : [{ name: oemOriginalBrand, item: `/oem-cross-reference/${canonicalBrandSlug}` }]),
          { name: oemOriginalPart },
        ]}
      />
      <PageHeader 
        badge="Direct Replacement"
        title={isGeneric ? `OEM Part # ${oemOriginalPart} Brake Chamber Equivalent` : `${oemOriginalBrand} ${oemOriginalPart} Brake Chamber Equivalent`}
        description={isGeneric
          ? `Found an exact 1:1 direct aftermarket replacement for OEM brake chamber part number ${oemOriginalPart}. Direct fit for ${matchedChamber.name.split('(')[0].trim()} with zero bracket modifications required.`
          : `Found an exact 1:1 direct aftermarket replacement for ${oemOriginalBrand} brake chamber part number ${oemOriginalPart}. Direct fit for ${matchedChamber.name.split('(')[0].trim()} with zero bracket modifications required.`
        }
        breadcrumbs={[
          { label: 'Home', href: '/' },
          { label: 'OEM Cross-Reference', href: '/oem-cross-reference' },
          ...(isGeneric
            ? [{ label: 'Interchange Database', href: '/oem-cross-reference/database' }]
            : [{ label: oemOriginalBrand, href: `/oem-cross-reference/${params.brandSlug}` }]),
          { label: oemOriginalPart }
        ]}
      />

      <div className="container mx-auto px-4 lg:px-8 max-w-6xl -mt-10 relative z-20">
        
        {/* Success Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl px-6 py-5 mb-8 shadow-sm animate-in fade-in slide-in-from-top-4 duration-700 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-emerald-500 text-white p-2.5 rounded-full flex-shrink-0 shadow-sm">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-emerald-950 font-bold text-lg sm:text-xl tracking-tight !mb-0.5">100% Compatibility Match Verified</h2>
              <p className="text-emerald-800 text-sm font-medium">
                We found the exact BRC factory-direct equivalent for {isGeneric ? `OEM part #${oemOriginalPart}` : `your ${oemOriginalBrand} part`}.
              </p>
            </div>
          </div>
          <div className="flex items-center text-sm font-bold text-emerald-900 border border-emerald-200 bg-white/90 px-4 py-2.5 rounded-xl shrink-0 shadow-sm">
            <span className="text-emerald-700 mr-2 uppercase tracking-wider text-xs">OEM SKU:</span> <span className="font-mono text-emerald-950 font-bold">{oemOriginalPart}</span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Content Area */}
          <div className="flex-grow flex flex-col gap-8">
            
            {/* Visual Match Visualization */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150 fill-mode-both">
              <div className="flex flex-col md:flex-row items-center gap-4 sm:gap-6 mb-6">
                {/* OEM Side */}
                <div className="flex-1 w-full bg-white rounded-2xl p-6 border border-slate-200 text-center relative overflow-hidden shadow-sm">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-400"></div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1.5">Original Part</div>
                  <div className="font-black text-xl sm:text-2xl text-navy-900 mb-1">
                    {isGeneric ? 'OEM Interchange' : oemOriginalBrand}
                  </div>
                  <div className="font-mono text-slate-700 font-bold bg-slate-100 py-1 px-3 rounded-lg inline-block text-sm border border-slate-200/80">{oemOriginalPart}</div>
                </div>

                {/* Arrow */}
                <div className="flex-shrink-0 bg-white text-amber-500 p-3.5 rounded-full hidden md:block border border-slate-200 shadow-sm">
                  <Replace className="w-5 h-5" />
                </div>
                <div className="flex-shrink-0 bg-white text-amber-500 p-3.5 rounded-full md:hidden rotate-90 border border-slate-200 shadow-sm">
                  <Replace className="w-5 h-5" />
                </div>

                {/* BRC Side */}
                <div className="flex-1 w-full bg-amber-50/70 rounded-2xl p-6 border border-amber-300 text-center relative overflow-hidden shadow-sm">
                  <div className="absolute top-0 left-0 w-full h-1.5 bg-amber-500"></div>
                  <div className="text-xs font-bold text-amber-700 uppercase tracking-widest mb-1.5">BRC Equivalent</div>
                  <div className="font-black text-xl sm:text-2xl text-navy-900 mb-1">BRC {matchedChamber.type}</div>
                  <div className="font-mono font-bold text-amber-900 bg-amber-100 py-1 px-3 rounded-lg inline-block text-sm border border-amber-300">{matchedChamber.name.split('(')[0].trim()}</div>
                </div>
              </div>

              {/* The Product Card */}
              <div className="mb-2">
                <ProductListCard product={matchedChamber} categoryPath={categoryPath} />
              </div>
            </div>

            {/* Spec Comparison Checklist */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300 fill-mode-both">
              <h3 className="text-xl font-bold text-navy-900 mb-6 flex items-center border-b border-slate-100 pb-4">
                <Settings2 className="w-5 h-5 mr-3 text-amber-500" />
                Engineering Verification
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 mb-8">
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-0.5">Chamber Type</div>
                    <div className="font-bold text-navy-900">{matchedChamber.type}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-0.5">Stroke Profile</div>
                    <div className="font-bold text-navy-900">{matchedChamber.strokeSize} <span className="text-slate-400 font-normal">({matchedChamber.strokeInch || matchedChamber.specifications.strokeMetric})</span></div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-0.5">Mounting Bolt Spacing</div>
                    <div className="font-bold text-navy-900">{matchedChamber.specifications.mountingBoltSpacing || '120.7 mm (4.75")'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-0.5">Pushrod Length</div>
                    <div className="font-bold text-navy-900">{matchedChamber.specifications.pushRodLength || matchedChamber.pushRodLengthInch || 'Standard Cut-to-Length'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-0.5">Inlet Port Spec</div>
                    <div className="font-bold text-navy-900">{matchedChamber.specifications.inletPortThreadSize || matchedChamber.specifications.portSize || '3/8" NPT'}</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs text-slate-500 uppercase font-bold tracking-wider mb-0.5">Target Application</div>
                    <div className="font-bold text-navy-900">{matchedChamber.application || 'Heavy-Duty Commercial Axles'}</div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 mb-2">
                  <BadgeCheck className="w-5 h-5 text-emerald-600" />
                  <h4 className="font-bold text-navy-900 !mb-0">Form, Fit & Function Guaranteed</h4>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">
                  This BRC chamber provides a precision 1:1 mechanical and pneumatic replacement for {isGeneric ? <>OEM Part # <strong className="text-navy-900">{oemOriginalPart}</strong></> : <><strong className="text-navy-900">{oemOriginalBrand} {oemOriginalPart}</strong></>}, guaranteeing factory pushrod alignment, mounting stud centerlines, and calibrated release timing. 100% direct fit with zero bracket modifications required.
                </p>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row items-center gap-4">
                 <Link href={`/${categoryPath}/${matchedChamber.slug}`} className="w-full sm:w-auto inline-flex items-center justify-center bg-amber-500 text-navy-950 font-bold py-3.5 px-8 rounded-xl hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20">
                   View Details & Add to Quote <ArrowRight className="w-4 h-4 ml-2" />
                 </Link>
                 <Link href="/oem-cross-reference" className="w-full sm:w-auto inline-flex items-center justify-center bg-white text-navy-900 font-bold py-3.5 px-8 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm">
                   Search Another Part
                 </Link>
              </div>
            </div>

            {/* OEM Interchange FAQs for AEO */}
            <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
              <h3 className="text-xl font-bold text-navy-900 mb-5">
                {isGeneric ? `OEM ${oemOriginalPart}` : `${oemOriginalBrand} ${oemOriginalPart}`} Interchange FAQs
              </h3>
              <GlobalFAQAccordion faqs={oemFaqs} />
            </div>
          </div>
          
          {/* Sidebar */}
          <div className="w-full lg:w-80 shrink-0 animate-in fade-in slide-in-from-right-8 duration-700 delay-500 fill-mode-both">
             <div className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-navy-700 lg:sticky top-8 overflow-hidden relative">
               {/* Decorative glow */}
               <div className="absolute top-0 right-0 w-40 h-40 bg-amber-500/10 rounded-full blur-[50px] -mr-10 -mt-10 z-0 pointer-events-none"></div>
               
               <div className="relative z-10">
                 <h3 className="font-bold text-xl mb-6 flex items-center border-b border-white/10 pb-4 !text-white">
                   <ShieldCheck className="w-5 h-5 mr-3 text-amber-400" />
                   Why switch to BRC?
                 </h3>
                 <ul className="space-y-5 mb-8">
                   <li className="flex gap-4">
                     <div className="w-2 h-2 rounded-full bg-amber-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div>
                     <p className="text-sm text-slate-300 leading-relaxed"><strong className="!text-white block mb-0.5">Wholesale Pricing</strong> Buy direct from the factory and cut out the middleman distributor margins.</p>
                   </li>
                   <li className="flex gap-4">
                     <div className="w-2 h-2 rounded-full bg-amber-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div>
                     <p className="text-sm text-slate-300 leading-relaxed"><strong className="!text-white block mb-0.5">Tested Quality</strong> Rated for over 1 million duty cycles in extreme operating environments.</p>
                   </li>
                   <li className="flex gap-4">
                     <div className="w-2 h-2 rounded-full bg-amber-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div>
                     <p className="text-sm text-slate-300 leading-relaxed"><strong className="!text-white block mb-0.5">Global Logistics</strong> We handle everything from EXW to CIF. Most parts ship same-day globally.</p>
                   </li>
                 </ul>
                 <Link href={`/quote?part=${encodeURIComponent(oemOriginalPart)}&brand=${encodeURIComponent(isGeneric ? 'OEM' : oemOriginalBrand)}`} className="block w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-navy-950 text-center rounded-xl text-sm font-black uppercase tracking-widest transition-all shadow-lg shadow-amber-500/20">
                   Request Bulk Pricing
                 </Link>
               </div>
             </div>
          </div>
          
        </div>
      </div>

      {/* Suggested Cross References */}
      <div className="container mx-auto px-4 lg:px-8 max-w-6xl mt-16 mb-2">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-slate-200 pb-4 gap-2">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-amber-600 mb-1">Catalog Interchange</div>
            <h3 className="text-2xl font-bold text-navy-900 !mb-0">
              {isGeneric ? 'More Verified OEM Cross-References' : `More ${oemOriginalBrand} Cross-References`}
            </h3>
          </div>
          <Link href={isGeneric ? '/oem-cross-reference/database' : `/oem-cross-reference/${params.brandSlug}`} className="text-amber-600 hover:text-amber-700 font-bold text-sm inline-flex items-center gap-1 group">
            {isGeneric ? 'Browse Full Interchange Database' : `Browse All ${oemOriginalBrand} Parts`} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
      <CrossReferenceMarquee filterBrand={isGeneric ? undefined : oemOriginalBrand} maxItems={15} />
    </div>
  );
}
