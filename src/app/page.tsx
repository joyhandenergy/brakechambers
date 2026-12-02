import React from 'react';
import type { Metadata } from 'next';
import HomeClient from '@/features/home/components/HomeClient';
import { getBlogPosts, getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 3600;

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

  // Structured Data (JSON-LD) for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "BRC Brake Chambers",
    "legalName": "Zhejiang GAP Auto Parts Co., Ltd.",
    "url": "https://www.brakechambers.com",
    "logo": "https://www.brakechambers.com/images/logo-brc.png",
    "image": "https://www.brakechambers.com/images/hero_image1.jpg",
    "description": "Direct manufacturer of heavy-duty commercial air brake chambers, 30/30 spring brakes, service chambers, and air disc brake actuators replacing Bendix, Haldex, Meritor, and WABCO.",
    "foundingDate": "2005",
    "email": "sales@brakechambers.com",
    "telephone": "+86-133-9585-6758",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "Block 3, No 55 Tianyang Rd, Fengqiao",
      "addressLocality": "Zhuji",
      "addressRegion": "Zhejiang",
      "postalCode": "311811",
      "addressCountry": "CN"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "telephone": "+86-133-9585-6758",
      "contactType": "sales",
      "email": "sales@brakechambers.com",
      "availableLanguage": ["English", "Chinese"]
    },
    "sameAs": [
      "https://www.facebook.com/profile.php?id=61594923702878",
      "https://www.instagram.com/brakechambers",
      "https://www.youtube.com/@BrakeChambers",
      "https://www.tiktok.com/@brakechambers"
    ]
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
