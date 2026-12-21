import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import TechnicalResourcesClient from '@/features/technical-resources/components/TechnicalResourcesClient';
import { getPageSeo, getTechnicalResources } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';
import { SITE_ORGANIZATION_ID, SITE_URL } from '@/lib/structuredData';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/technical-resources');
  const title = seo?.title || 'Brake Chamber Technical Resources - Guides, Specs & Data Sheets | BRC';
  const description = seo?.description || 'Installation guides, size charts, torque specs, and selection guides for BRC brake chambers. Technical resources for engineers, technicians & fleet managers.';

  return buildPageMetadata({
    title,
    description,
    path: '/technical-resources',
    keywords: seo?.keywords?.length ? seo.keywords : ['Brake Chamber Technical Guides', 'Installation Guide', 'Size Charts', 'Torque Specs'],
    image: '/images/pageheaders/brc_technicalspec.jpg',
  });
}

export default async function TechnicalResourcesPage() {
  const resources = await getTechnicalResources();

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Brake Chamber Technical Resources & Documentation',
    description:
      'Comprehensive technical library for commercial brake chambers including installation guides, size charts, stroke length specifications, caging procedures, and selection guides.',
    url: `${SITE_URL}/technical-resources`,
    publisher: {
      '@id': SITE_ORGANIZATION_ID,
    },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: resources.length,
      itemListElement: resources.map((res: any, idx: number) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: res.title,
        url: `${SITE_URL}/technical-resources/${res.slug}`,
      })),
    },
  };

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TechnicalResourcesClient resources={resources} />
      <BreadcrumbSchema items={[
        { name: 'Technical Resources' }
      ]} />
    </main>
  );
}
