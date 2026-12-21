import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import BrakeRandDClient from '@/features/manufacturing/components/BrakeRandDClient';
import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/manufacturing/research-development');
  const title = seo?.title || 'Brake Chamber Engineering & R&D | BRC';
  const description = seo?.description || 'Explore BRC brake chamber engineering and R&D, including product development, OEM matching, performance improvement and application-specific solutions.';
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : ['Brake Chamber R&D', '3D CAD Modeling', 'FEA Simulation Air Brakes'];

  return buildPageMetadata({
    title,
    description,
    path: '/manufacturing/research-development',
    keywords,
    image: '/images/manufacturing/brc_brakechambers_3d_cd_modeling_design.jpg',
  });
}

export default function BrakeRandDPage() {
  return (
    <main>
      <BrakeRandDClient />
      <BreadcrumbSchema items={[
        { name: 'Manufacturing', item: '/manufacturing' },
        { name: 'Brake R&D' }
      ]} />
    </main>
  );
}
