import { Metadata } from 'next';
import DistributorsClient from '@/features/distributors/components/DistributorsClient';

import { getPageSeo } from '@/sanity/queries';
import { buildPageMetadata } from '@/lib/seo';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getPageSeo('/distributors');
  const title = seo?.title || 'Global Distributor Network & Partner Portal | BRC Brake Chambers';
  const description = seo?.description || 'Find a BRC distributor near you, or log in to the wholesale partner portal to access B2B pricing, inventory, and place bulk orders.';

  return buildPageMetadata({
    title,
    description,
    path: '/distributors',
    keywords: seo?.keywords,
    image: '/images/pageheaders/brc_whosale_distributor.jpg',
    imageAlt: 'BRC Global Distributor Network',
  });
}

export default function DistributorsPage() {
  return <DistributorsClient />;
}
