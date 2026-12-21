/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  compress: true,
  productionBrowserSourceMaps: false,
  enablePrerenderSourceMaps: false,
  experimental: {
    serverSourceMaps: false,
    turbopackSourceMaps: false,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2592000, // 30 days
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'placehold.co',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.sanity.io',
      },
    ],
    dangerouslyAllowSVG: true,
  },
  async rewrites() {
    return [
      {
        source: '/blogImg/:path*',
        destination: '/blogImage/:path*',
      },
      {
        source: '/products/:file(.*\\.(?:jpg|jpeg|png|webp|svg|gif))',
        destination: '/productsImage/:file',
      },
    ];
  },
  async redirects() {
    return [
      // Explicit legacy mappings -> canonical category/subcategory hubs (zero 404 targets)
      { source: '/type-3030-standard-1', destination: '/spring-brake-chambers/30-30-air-brake-chambers', permanent: true },
      { source: '/type-3030-long-stroke-2', destination: '/spring-brake-chambers/30-30-air-brake-chambers', permanent: true },
      { source: '/type-2430-standard-3', destination: '/spring-brake-chambers/24-30-24-24-spring-brakes', permanent: true },
      { source: '/type-2430-long-stroke-4', destination: '/spring-brake-chambers/24-30-24-24-spring-brakes', permanent: true },
      { source: '/type-2024-standard-5', destination: '/spring-brake-chambers/20-24-spring-brake-chambers', permanent: true },
      { source: '/type-30-standard-6', destination: '/service-brake-chambers/type-30-service-chambers', permanent: true },
      { source: '/type-30-long-stroke-7', destination: '/service-brake-chambers/type-30-service-chambers', permanent: true },
      { source: '/type-24-standard-8', destination: '/service-brake-chambers/type-12-16-24-service-chambers', permanent: true },
      { source: '/type-20-standard-9', destination: '/service-brake-chambers/type-20-steer-axle-brake-chambers', permanent: true },
      { source: '/type-16-standard-10', destination: '/service-brake-chambers/type-12-16-24-service-chambers', permanent: true },
      
      // Consolidation Redirects
      { source: '/oem-cross-reference/visual-guide', destination: '/technical-resources/identification', permanent: true },
      { source: '/oem-cross-reference/interchange', destination: '/oem-cross-reference/database', permanent: true },
      { source: '/quality-assurance', destination: '/manufacturing/quality-assurance', permanent: true },
      { source: '/spring-brakes', destination: '/spring-brake-chambers', permanent: true },
      { source: '/spring-brakes/:slug*', destination: '/spring-brake-chambers', permanent: true },
      { source: '/service-chambers', destination: '/service-brake-chambers', permanent: true },
      { source: '/service-chambers/:slug*', destination: '/service-brake-chambers', permanent: true },
      { source: '/chamber-parts-kits', destination: '/parts-and-kits', permanent: true },
      { source: '/chamber-parts-kits/:slug*', destination: '/parts-and-kits', permanent: true },
      { source: '/capabilities', destination: '/manufacturing', permanent: true },
      { source: '/oem-cross-reference/part-search', destination: '/oem-cross-reference', permanent: true },
      { source: '/oem-cross-reference/tsi', destination: '/oem-cross-reference/tse', permanent: true },
      { source: '/oem-cross-reference/zf-wabco', destination: '/oem-cross-reference/wabco', permanent: true },
      { source: '/oem-cross-reference/zf-wabco-spring-brake-chambers', destination: '/oem-cross-reference/wabco-spring-brake-chambers', permanent: true },
      { source: '/oem-cross-reference/zf-wabco-service-brake-chambers', destination: '/oem-cross-reference/wabco-service-brake-chambers', permanent: true },
      { source: '/oem-cross-reference/zf-wabco-air-disc-brake-actuators', destination: '/oem-cross-reference/wabco-air-disc-brake-actuators', permanent: true },
      { source: '/oem-cross-reference/tse-brakes', destination: '/oem-cross-reference/tse', permanent: true },
      { source: '/oem-cross-reference/tse-brakes-spring-brake-chambers', destination: '/oem-cross-reference/tse-spring-brake-chambers', permanent: true },
      { source: '/oem-cross-reference/tse-brakes-service-brake-chambers', destination: '/oem-cross-reference/tse-service-brake-chambers', permanent: true },
      { source: '/oem-cross-reference/fuso', destination: '/oem-cross-reference/mitsubishi-fuso', permanent: true },
      { source: '/oem-cross-reference/fuso-spring-brake-chambers', destination: '/oem-cross-reference/mitsubishi-fuso-spring-brake-chambers', permanent: true },
      { source: '/oem-cross-reference/fuso-service-brake-chambers', destination: '/oem-cross-reference/mitsubishi-fuso-service-brake-chambers', permanent: true },
      { source: '/service-brake-chambers/type-20-service-brake-chambers', destination: '/service-brake-chambers/type-20-steer-axle-brake-chambers', permanent: true },
      { source: '/service-brake-chambers/type-30-service-brake-chambers', destination: '/service-brake-chambers/type-30-service-chambers', permanent: true },
      { source: '/service-brake-chambers/type-36-service-brake-chambers', destination: '/service-brake-chambers/type-36-service-chambers', permanent: true },
      
      // Blog Post 301 Permanent Redirects
      { source: '/blog/arctic-mining-success', destination: '/blog/cold-weather-brake-chambers', permanent: true },
      { source: '/blog/how-to-diagnose-air-leaks-spring-brake-chambers', destination: '/blog/diagnose-air-leaks-spring-brake-chambers', permanent: true },
      { source: '/blog/air-disc-brakes-vs-drum-brakes-future-of-trucking', destination: '/blog/air-disc-vs-drum-brakes', permanent: true },
      { source: '/blog/brake-chamber-sizing-guide-type-30-24-16', destination: '/blog/brake-chamber-sizing-guide', permanent: true },
      { source: '/blog/usa-brake-chamber-regulations-fmvss-121-compliance', destination: '/blog/fmvss-121-compliance-importers', permanent: true },
      { source: '/blog/fleet-brake-maintenance-reduce-downtime-save-money', destination: '/blog/fleet-brake-maintenance-guide', permanent: true },
      
      // Accessories
      { source: '/diaphragm-type-30-rubber-diaphragm-a1', destination: '/parts-and-kits/brake-chamber-diaphragms', permanent: true },
      { source: '/diaphragm-type-24-rubber-diaphragm-a2', destination: '/parts-and-kits/brake-chamber-diaphragms', permanent: true },
    ];
  },
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|jpeg|png|webp|avif|ico|woff|woff2)',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
