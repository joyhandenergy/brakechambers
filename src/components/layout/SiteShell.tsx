'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Script from 'next/script';
import NextTopLoader from 'nextjs-toploader';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import WhatsAppWidget from '@/components/layout/WhatsAppWidget';
import CookieConsent from '@/components/layout/CookieConsent';
import SplashScreen from '@/components/layout/SplashScreen';
import EventModal from '@/components/layout/EventModal';
import GlobalSearchModal from '@/components/ui/GlobalSearchModal';

export default function SiteShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStudio = pathname === '/studio' || pathname?.startsWith('/studio/');

  if (isStudio) {
    return <>{children}</>;
  }

  return (
    <div className="flex flex-col min-h-screen overflow-x-clip">
      <NextTopLoader
        color="#FFB000"
        initialPosition={0.08}
        crawlSpeed={200}
        height={3}
        crawl={true}
        showSpinner={false}
        easing="ease"
        speed={200}
        shadow="0 0 10px #FFB000,0 0 5px #FFB000"
        zIndex={9999}
      />

      {/* Hidden Google Translate Element */}
      <div id="google_translate_element" style={{ display: 'none' }} />
      <Script
        id="google-translate-init"
        strategy="lazyOnload"
        dangerouslySetInnerHTML={{
          __html: `
            window.googleTranslateElementInit = function() {
              new google.translate.TranslateElement({
                pageLanguage: 'en',
                includedLanguages: 'en,zh-CN',
                autoDisplay: false
              }, 'google_translate_element');
            };
          `,
        }}
      />
      <Script
        src="https://translate.googleapis.com/translate_a/element.js?cb=googleTranslateElementInit"
        strategy="lazyOnload"
      />

      {/* Ahrefs Web Analytics */}
      <Script
        src="https://analytics.ahrefs.com/analytics.js"
        data-key="i1gVBXGaGQkbrtol03jXyQ"
        strategy="lazyOnload"
      />

      <SplashScreen />
      <Navbar />
      <main className="flex-grow">{children}</main>
      <GlobalSearchModal />
      <WhatsAppWidget />
      <CookieConsent />
      <EventModal />
      <Footer />
    </div>
  );
}
