import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import PrivateLabelClient from '@/features/manufacturing/components/PrivateLabelClient';
import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/manufacturing/private-label');
  const title = seo?.title || 'Private Label Brake Chambers & OEM Branding | BRC';
  const description = seo?.description || 'Launch private label brake chambers with custom branding, packaging and OEM support for distributors and commercial vehicle parts businesses.';
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : ['Private Label Brake Chambers', 'White Label Air Brake Actuators', 'Custom Branded Truck Parts'];

  return buildPageMetadata({
    title,
    description,
    path: '/manufacturing/private-label',
    keywords,
    image: '/images/manufacturing/brc_brakechamber_ip_protection.jpg',
  });
}

export default function PrivateLabelPage() {
  return (
    <main>
      <PrivateLabelClient />
      <BreadcrumbSchema items={[
        { name: 'Manufacturing', item: '/manufacturing' },
        { name: 'Private Label & White Label' }
      ]} />
    </main>
  );
}
