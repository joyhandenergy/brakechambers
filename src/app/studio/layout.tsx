import type { Metadata, Viewport } from 'next';
import {
  NextStudioLayout,
  metadata as studioMetadata,
  viewport as studioViewport,
} from 'next-sanity/studio';

export const metadata: Metadata = {
  ...studioMetadata,
  title: 'BRC Studio | Content Management',
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  ...studioViewport,
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <NextStudioLayout>{children}</NextStudioLayout>;
}
