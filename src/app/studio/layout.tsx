import type { Metadata, Viewport } from 'next';

export const metadata: Metadata = {
  title: 'BRC Studio | Content Management',
  referrer: 'same-origin',
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

const studioContainerStyle: React.CSSProperties = {
  height: '100vh',
  maxHeight: '100dvh',
  overscrollBehavior: 'none',
  WebkitFontSmoothing: 'antialiased',
  overflow: 'auto',
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div id="sanity" data-ui="NextStudioLayout" style={studioContainerStyle}>
      {children}
    </div>
  );
}
