import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import HighVolumeOrdersClient from '@/features/manufacturing/components/HighVolumeOrdersClient';
import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/manufacturing/high-volume-orders');
  const title = seo?.title || 'Wholesale Brake Chambers & Volume Pricing | BRC';
  const description = seo?.description || 'Buy brake chambers in bulk with factory-direct volume pricing. BRC supports wholesale, LCL and container orders for distributors and fleets.';
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : ['High Volume Brake Chamber Orders', 'Container Brake Chamber Wholesale', 'Factory Direct Pricing'];

  return buildPageMetadata({
    title,
    description,
    path: '/manufacturing/high-volume-orders',
    keywords,
    image: '/images/pageheaders/brc_manufacturing.jpg',
  });
}

export default function HighVolumeOrdersPage() {
  return (
    <main>
      <HighVolumeOrdersClient />
      <BreadcrumbSchema items={[
        { name: 'Manufacturing', item: '/manufacturing' },
        { name: 'High Volume Orders' }
      ]} />
    </main>
  );
}
