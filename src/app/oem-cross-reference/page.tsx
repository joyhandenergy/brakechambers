import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import OEMCrossReferenceClient from '@/features/oem/components/OEMCrossReferenceClient';


import { getPageSeo, getProducts } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/oem-cross-reference');
  const title = seo?.title || 'OEM Brake Chamber Cross-Reference — Find Direct Replacements | BRC';
  const description = seo?.description || 'Search Bendix, Haldex, Meritor, Knorr-Bremse, WABCO, SORL, TSE & MGM part numbers and find the exact BRC brake chamber equivalent. Verified fit, form & function.';

  return buildPageMetadata({
    title,
    description,
    path: '/oem-cross-reference',
    keywords: seo?.keywords || ['Brake Chamber Cross Reference', 'Bendix Interchange', 'Haldex Replacement', 'Meritor Cross Reference', 'Wabco Air Brakes', 'MGM Brakes'],
    image: '/images/pageheaders/brc_crossreference.jpg',
  });
}

export default async function OEMCrossReference() {
  const products = await getProducts();

  return (
    <>
      <OEMCrossReferenceClient products={products} />


      {/* JSON-LD Schema */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "name": "BRC Brake Chamber Cross-Reference Tool",
          "operatingSystem": "Web",
          "applicationCategory": "BusinessApplication",
          "description": "Find aftermarket equivalents for major commercial air brake brands including Bendix, Haldex, Meritor, Wabco, and MGM.",
          "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD"
          },
          "provider": {
            "@type": "Organization",
            "name": "BRC Brake Chambers"
          }
        }
      ) }} />
      <BreadcrumbSchema items={[{ name: 'OEM Cross-Reference' }]} />
    </>
  );
}
