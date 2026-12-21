import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import MaterialSourcingClient from '@/features/manufacturing/components/MaterialSourcingClient';
import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/manufacturing/material-sourcing');
  const title = seo?.title || 'Brake Chamber Material Sourcing: Steel, Rubber & Aluminum | BRC';
  const description = seo?.description || 'Inside our brake chamber material sourcing process: 8-gauge steel, high-strength neoprene rubber, and ADC12 aluminum. Verified for grade, thickness, and hardness before production.';
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : ['Brake Chamber Materials', 'EPDM Neoprene Diaphragm', '8-Gauge Steel Brake Housing'];

  return buildPageMetadata({
    title,
    description,
    path: '/manufacturing/material-sourcing',
    keywords,
    image: '/images/manufacturing/brc_brakechamber_forming.jpg',
  });
}

export default function MaterialSourcingPage() {
  return (
    <main>
      <MaterialSourcingClient />
      <BreadcrumbSchema items={[
        { name: 'Manufacturing', item: '/manufacturing' },
        { name: 'Material Sourcing' }
      ]} />
    </main>
  );
}
