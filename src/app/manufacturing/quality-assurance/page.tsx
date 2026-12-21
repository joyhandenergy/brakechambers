import React from 'react';
import type { Metadata } from 'next';
import BreadcrumbSchema from '@/components/layout/BreadcrumbSchema';
import TestingLaboratoryClient from '@/features/manufacturing/components/TestingLaboratoryClient';
import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/manufacturing/quality-assurance');
  const title = seo?.title || 'Brake Chamber Testing & Quality Assurance | BRC';
  const description = seo?.description || 'See how BRC manages brake chamber quality with production inspections, leak testing, performance checks and manufacturing quality control.';
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : ['Brake Chamber Testing', 'IATF 16949 Quality Assurance', 'FMVSS-121 Salt Spray Testing'];

  return buildPageMetadata({
    title,
    description,
    path: '/manufacturing/quality-assurance',
    keywords,
    image: '/images/manufacturing/brc_brakechamber_inside_manufacturing.jpg',
  });
}

export default function TestingLaboratoryPage() {
  return (
    <main>
      <TestingLaboratoryClient />
      <BreadcrumbSchema items={[
        { name: 'Manufacturing', item: '/manufacturing' },
        { name: 'Quality Assurance & Lab' }
      ]} />
    </main>
  );
}
