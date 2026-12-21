import React from 'react';
import type { Metadata } from 'next';
import HomeClient from '@/features/home/components/HomeClient';
import { getBlogPosts, getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';
import { SITE_ORGANIZATION_ID, SITE_URL, SITE_WEBSITE_ID } from '@/lib/structuredData';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/');
  const title = seo?.title || 'Brake Chamber Manufacturer & Supplier for Trucks | BRC';
  const description = seo?.description || 'Direct manufacturer of air brake chambers, 30/30 (3030) spring brakes & long-stroke actuators for semi trucks and trailers. IATF 16949 OEM replacements.';
  const keywords = seo?.keywords?.length
    ? seo.keywords
    : 'Brake Chambers, Air Brake Chambers, Commercial Air Brakes, Semi Truck Brake Chambers, Trailer Brake Chambers, 3030 Brake Chamber, Type 24 Brake Chamber, Long Stroke Brake Chamber, Short Stroke Brake Chamber, Bendix Replacement, Meritor Replacement, Wabco Replacement, Haldex Replacement';

  return buildPageMetadata({
    title,
    description,
    path: '/',
    keywords,
    image: '/images/hero_image1.jpg',
  });
}

export default async function Home() {
  const blogPosts = await getBlogPosts();

  // Structured Data (JSON-LD) for Home WebPage linked cleanly to global #organization & #website
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${SITE_URL}/#webpage`,
    url: SITE_URL,
    name: 'BRC Brake Chambers | Commercial Air Brake Manufacturer',
    description:
      'Direct manufacturer of heavy-duty commercial air brake chambers, 30/30 spring brakes, service chambers, and air disc brake actuators replacing Bendix, Haldex, Meritor, and WABCO.',
    isPartOf: { '@id': SITE_WEBSITE_ID },
    about: { '@id': SITE_ORGANIZATION_ID },
    publisher: { '@id': SITE_ORGANIZATION_ID },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/images/hero_image1.jpg`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Render the interactive client component */}
      <HomeClient blogPosts={blogPosts} />
    </>
  );
}
