import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import CustomOemClient from '@/features/manufacturing/components/CustomOemClient';
import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/manufacturing/custom-oem');
  const title = seo?.title || 'Custom OEM Brake Chamber Manufacturer | BRC';
  const description = seo?.description || 'Custom OEM brake chamber manufacturing for commercial vehicles, with support for specifications, product development, branding and production.';
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : ['Custom OEM Brake Chambers', 'Brake Chamber Contract Manufacturing', 'IATF 16949 OEM Factory'];

  return buildPageMetadata({
    title,
    description,
    path: '/manufacturing/custom-oem',
    keywords,
    image: '/images/manufacturing/brc_brakechamber_design_review.jpg',
  });
}

export default function CustomOemPage() {
  return (
    <main>
      <CustomOemClient />
      <BreadcrumbSchema items={[
        { name: 'Manufacturing', item: '/manufacturing' },
        { name: 'Custom OEM Manufacturing' }
      ]} />
    </main>
  );
}
