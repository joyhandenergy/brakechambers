import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import ProductionProcessClient from '@/features/manufacturing/components/ProductionProcessClient';
import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/manufacturing/process');
  const title = seo?.title || 'Brake Chamber Manufacturing Process | BRC';
  const description = seo?.description || 'Learn about BRC’s brake chamber manufacturing process, from component preparation and assembly to testing, quality checks and final inspection.';
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : ['Brake Chamber Manufacturing Process', 'Robotic Welding', 'E-Coating Brake Chambers'];

  return buildPageMetadata({
    title,
    description,
    path: '/manufacturing/process',
    keywords,
    image: '/images/manufacturing/brc_brakechamber_robotic_welding.jpg',
  });
}

export default function ProductionProcessPage() {
  return (
    <main>
      <ProductionProcessClient />
      <BreadcrumbSchema items={[
        { name: 'Manufacturing', item: '/manufacturing' },
        { name: 'Manufacturing Process' }
      ]} />
    </main>
  );
}
