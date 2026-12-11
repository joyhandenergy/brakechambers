import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'BRC Studio | Content Management',
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
