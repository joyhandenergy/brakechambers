import { getBlogPosts, getProducts, getTechnicalResources } from '@/sanity/queries';
import { getCanonicalOemBrandSlug, normalizeBrandToken } from '@/lib/oemBrandMatching';
import type { BrakeChamber } from '@/types';

const SITE_URL = 'https://www.brakechambers.com';

function resolveCategorySegment(category: string): string {
  if (category === 'Spring Brake') return 'spring-brake-chambers';
  if (category === 'Service Brake') return 'service-brake-chambers';
  if (category === 'Air Disc Actuator') return 'air-disc-brake-actuators';
  if (category === 'Parts & Kits') return 'parts-and-kits';
  return 'products';
}

function stripHtml(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function collectOemBrands(products: BrakeChamber[]): Array<{ name: string; slug: string }> {
  const brandMap = new Map<string, string>();
  products.forEach((p) => {
    p.oemPartNumbers?.forEach((oem) => {
      if (!oem?.brand) return;
      const slug = getCanonicalOemBrandSlug(oem.brand);
      if (slug && !brandMap.has(slug)) {
        brandMap.set(slug, oem.brand);
      }
    });
  });
  return Array.from(brandMap.entries()).map(([slug, name]) => ({ slug, name }));
}

/**
 * Generates concise AI-discoverability summary for /llms.txt backed live by Sanity CMS.
 */
export async function buildLlmsTxt(): Promise<string> {
  const [products, posts, resources] = await Promise.all([
    getProducts(),
    getBlogPosts(),
    getTechnicalResources(),
  ]);

  const springCount = products.filter((p) => p.category === 'Spring Brake').length;
  const serviceCount = products.filter((p) => p.category === 'Service Brake').length;
  const adbCount = products.filter((p) => p.category === 'Air Disc Actuator').length;
  const partsCount = products.filter((p) => p.category === 'Parts & Kits').length;
  const oemBrands = collectOemBrands(products);

  const lines: string[] = [
    '# BRC Brake Chambers',
    '',
    '> Direct aftermarket manufacturer of heavy-duty commercial vehicle air brake chambers, spring brakes, service brake chambers, air disc brake actuators, and replacement components. Manufactured in Zhuji, Zhejiang, China with IATF 16949-aligned quality systems and exported globally to 30+ countries.',
    '',
    'BRC Brake Chambers supplies direct 1:1 OEM interchange replacements compatible with Bendix, Meritor, Haldex, WABCO, Knorr-Bremse, MGM Brakes, SORL, TSE, Automann, Isuzu, Hino, Nissan UD, Mitsubishi Fuso, and European truck/trailer axles.',
    '',
    '## Core Product Categories (Live Catalog)',
    '',
    `- [All Products (${products.length} models)](${SITE_URL}/products): Complete SSR-paginated commercial brake chamber & actuator catalog.`,
    `- [Spring Brake Chambers (${springCount} models)](${SITE_URL}/spring-brake-chambers): Double-diaphragm parking and emergency brakes (Type 30/30, 24/30, 24/24, 20/24, 16/24, 36/36).`,
    `- [Service Brake Chambers (${serviceCount} models)](${SITE_URL}/service-brake-chambers): Single-diaphragm steer, drive, and trailer axle service chambers (Type 12, 16, 20, 24, 30, 36).`,
    `- [Air Disc Brake Actuators (${adbCount} models)](${SITE_URL}/air-disc-brake-actuators): ADB actuators compatible with Knorr-Bremse, WABCO, Meritor, and Bendix disc calipers.`,
    `- [Chamber Parts & Rebuild Kits (${partsCount} models)](${SITE_URL}/parts-and-kits): Heavy-duty diaphragms, clamp bands, caging tools, and slack hardware.`,
    '',
    '## OEM Cross-Reference & Interchange Hubs',
    '',
    `- [OEM Cross-Reference Search Tool](${SITE_URL}/oem-cross-reference): Live part-number lookup across commercial brake OEMs.`,
    `- [Full Interchange Database](${SITE_URL}/oem-cross-reference/database): Browse mapped OEM part numbers by brand and chamber type.`,
    ...oemBrands.slice(0, 25).map(
      (b) => `- [${b.name} Cross-Reference](${SITE_URL}/oem-cross-reference/${b.slug})`
    ),
    '',
    '## Technical Resources & Engineering Guides',
    '',
    `- [Technical Resources Hub](${SITE_URL}/technical-resources): Installation manuals, CVSA stroke limits, and size charts.`,
    ...resources.map(
      (r: any) =>
        `- [${r.title}](${SITE_URL}/technical-resources/${r.slug}): ${r.description || 'Technical documentation'}`
    ),
    '',
    '## Recent Engineering Blog Articles',
    '',
    `- [Technical Blog Hub](${SITE_URL}/blog)`,
    ...posts.slice(0, 12).map(
      (post) => `- [${post.title}](${SITE_URL}/blog/${post.slug}): ${post.excerpt || ''}`
    ),
    '',
    '## Manufacturing, Quality & Export',
    '',
    `- [Manufacturing Hub](${SITE_URL}/manufacturing): Large-scale stamping, robotic welding, e-coat finishing, and IATF 16949-aligned QA in Zhuji, Zhejiang, China.`,
    `- [Quality Assurance](${SITE_URL}/manufacturing/quality-assurance): 100% pneumatic leak testing, >1,000,000 cycle endurance, FMVSS 121 compliance.`,
    `- [Custom OEM & Private Label](${SITE_URL}/manufacturing/custom-oem)`,
    `- [Request a Wholesale Quote](${SITE_URL}/quote)`,
    `- [Global Shipping](${SITE_URL}/shipping)`,
    '- Email: sales@brakechambers.com | Phone: +86 13395856758 | WhatsApp: +852 53629718',
    '- Factory Address: Block 3, No 55 Tianyang Rd, Fengqiao, Zhuji, Zhejiang, China 311811',
    '',
    '## Full Engineering Dossier',
    '',
    `- [llms-full.txt](${SITE_URL}/llms-full.txt): Complete per-model specifications, OEM part-number mappings, and technical index.`,
  ];

  return lines.join('\n');
}

/**
 * Generates exhaustive catalog, specification, and OEM cross-reference Markdown for /llms-full.txt.
 */
export async function buildLlmsFullTxt(): Promise<string> {
  const [products, posts, resources] = await Promise.all([
    getProducts(),
    getBlogPosts(),
    getTechnicalResources(),
  ]);

  const lines: string[] = [
    '# BRC Brake Chambers - Full Product, Specification & OEM Interchange Documentation',
    '',
    '> Zhejiang GAP Auto Parts Co., Ltd. (operating as BRC Brake Chambers). Manufacturer in Zhuji, Zhejiang, China supplying direct aftermarket air brake chambers, spring brakes, service brakes, air disc brake actuators, and OEM interchange replacements globally.',
    '',
    '## 1. Company & Quality Overview',
    '',
    '- Legal Entity: Zhejiang GAP Auto Parts Co., Ltd. (BRC Brake Chambers)',
    '- Quality System: IATF 16949-aligned manufacturing, CMM dimensional verification, 100% pneumatic leak check at 100 PSI, ASTM B117 500-hour salt spray corrosion resistance, FMVSS 121 compliance.',
    '- Commercial Contact: sales@brakechambers.com | +86 13395856758 | WhatsApp +852 53629718',
    '- Export Terms: FOB Ningbo/Shanghai, CIF, CFR, DDP (FCL & mixed-pallet LCL programs).',
    '',
    `## 2. Live Product Catalog & Engineering Specs (${products.length} Active Models)`,
    '',
  ];

  products.forEach((p, idx) => {
    const categorySeg = resolveCategorySegment(p.category);
    const productUrl = `${SITE_URL}/${categorySeg}/${p.slug}`;
    const specs = p.specifications || ({} as BrakeChamber['specifications']);
    lines.push(`### ${idx + 1}. ${p.name}`);
    lines.push(`- URL: ${productUrl}`);
    lines.push(`- Category: ${p.category} | Model Type: ${p.type} | Stroke: ${p.strokeSize}`);
    if (p.modelDesignation) lines.push(`- Model Designation: ${p.modelDesignation}`);
    if (p.application) lines.push(`- Application: ${p.application}`);
    if (specs.strokeMetric || p.strokeInch) {
      lines.push(`- Stroke Length: ${specs.strokeMetric || p.strokeInch}`);
    }
    if (specs.pushrodLengthMetric || specs.pushRodLength || p.pushRodLengthInch) {
      lines.push(`- Pushrod Length: ${specs.pushrodLengthMetric || specs.pushRodLength || p.pushRodLengthInch}`);
    }
    if (specs.mountingBoltSpacing) lines.push(`- Mounting Stud Center Spacing: ${specs.mountingBoltSpacing}`);
    if (specs.mountingStudThread) lines.push(`- Mounting Stud Thread: ${specs.mountingStudThread}`);
    if (specs.inletPortThreadSize || specs.portSize) {
      lines.push(`- Air Port Thread: ${specs.inletPortThreadSize || specs.portSize}`);
    }
    if (specs.maxOperatingPressure) lines.push(`- Max Operating Pressure: ${specs.maxOperatingPressure}`);
    if (specs.operatingTemperature) lines.push(`- Operating Temperature: ${specs.operatingTemperature}`);
    if (p.material) lines.push(`- Housing Material: ${p.material}`);

    const desc = stripHtml(p.description);
    if (desc) lines.push(`- Summary: ${desc.slice(0, 320)}`);

    if (Array.isArray(p.oemPartNumbers) && p.oemPartNumbers.length > 0) {
      const oemLinks = p.oemPartNumbers
        .map((oem) => {
          const brandSlug = getCanonicalOemBrandSlug(oem.brand);
          const partSlug = normalizeBrandToken(oem.partNumber);
          return partSlug
            ? `${oem.brand} ${oem.partNumber} (${SITE_URL}/oem-cross-reference/${brandSlug}/${partSlug})`
            : `${oem.brand} ${oem.partNumber}`;
        })
        .join('; ');
      lines.push(`- Direct OEM Cross-References: ${oemLinks}`);
    }
    lines.push('');
  });

  lines.push('## 3. Technical Library & Engineering Resources');
  lines.push('');
  resources.forEach((r: any) => {
    lines.push(`- **${r.title}** (${SITE_URL}/technical-resources/${r.slug}): ${r.description || ''}`);
  });
  lines.push('');

  lines.push('## 4. Published Technical & Fleet Articles');
  lines.push('');
  posts.forEach((post) => {
    lines.push(`- **${post.title}** (${SITE_URL}/blog/${post.slug}) [${post.category}]: ${post.excerpt || ''}`);
  });

  return lines.join('\n');
}
