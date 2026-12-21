import { notFound, permanentRedirect } from 'next/navigation';
import type { Metadata } from 'next';
import { getProducts } from '@/sanity/queries';
import { findProductBySlug } from '@/lib/slugMapping';
import { buildPageMetadata } from '@/lib/seo';

export const dynamicParams = true;

export const revalidate = 86400;

function getCategoryPath(category: string): string {
  if (category === 'Spring Brake') return 'spring-brake-chambers';
  if (category === 'Service Brake') return 'service-brake-chambers';
  if (category === 'Air Disc Actuator') return 'air-disc-brake-actuators';
  if (category === 'Parts & Kits') return 'parts-and-kits';
  return 'products';
}

export async function generateMetadata(
  props: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const { slug } = params;
  
  const product = findProductBySlug(BRAKE_CHAMBERS, slug);

  if (product) {
    const categoryPath = getCategoryPath(product.category);
    const title = product.seo?.metaTitle || `${product.name} | BRC Brake Chambers`;
    const description = product.seo?.metaDescription || `Wholesale ${product.name}. Direct OEM replacement for commercial trucks & trailers. Factory-direct pricing and fast worldwide shipping.`;

    return buildPageMetadata({
      title,
      description,
      path: `/${categoryPath}/${product.slug}`,
      keywords: product.seo?.keywords,
      image: product.galleryUrls?.[0] || product.imageUrl,
    });
  }

  return { title: 'Product Not Found | BRC Brake Chambers' };
}

export default async function ProductRootPage(
  props: { params: Promise<{ slug: string }> }
) {
  const BRAKE_CHAMBERS = await getProducts();
  const params = await props.params;
  const { slug } = params;

  const product = findProductBySlug(BRAKE_CHAMBERS, slug);

  if (product) {
    const categoryPath = getCategoryPath(product.category);
    permanentRedirect(`/${categoryPath}/${product.slug}`);
  }

  notFound();
}
