import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import ManufacturingClient from '@/features/manufacturing/components/ManufacturingClient';

import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/manufacturing');
  const title = seo?.title || 'Brake Chamber Manufacturing in China - Inside Our IATF 16949-Aligned Factory | BRC';
  const description = seo?.description || 'Tour our high-capacity brake chamber factory in Zhejiang, China. IATF 16949-aligned production. 1M+ chambers produced annually. Serving 30+ countries.';

  return buildPageMetadata({
    title,
    description,
    path: '/manufacturing',
    keywords: seo?.keywords,
    image: '/images/pageheaders/brc_manufacturing.jpg',
  });
}

export default function ManufacturingPage() {
  return (
    <main>
      <ManufacturingClient />

      <BreadcrumbSchema items={[{ name: 'Manufacturing' }]} />
    </main>
  );
}
