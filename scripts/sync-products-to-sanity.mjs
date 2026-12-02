import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { createRequire } from 'module';
import ts from 'typescript';
import { createClient } from 'next-sanity';

const require = createRequire(import.meta.url);

function loadTsModule(relPath) {
  const fullPath = path.resolve(process.cwd(), relPath);
  const source = fs.readFileSync(fullPath, 'utf-8');
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: fullPath,
  });

  const mod = { exports: {} };
  const dir = path.dirname(fullPath);
  const localRequire = (spec) => {
    if (spec.startsWith('./') || spec.startsWith('../')) {
      const candidate = path.resolve(dir, spec);
      if (fs.existsSync(candidate + '.ts')) {
        return loadTsModule(path.relative(process.cwd(), candidate + '.ts'));
      }
      if (fs.existsSync(candidate + '.tsx')) {
        return loadTsModule(path.relative(process.cwd(), candidate + '.tsx'));
      }
    }
    if (spec.startsWith('@/')) {
      const sub = spec.slice(2);
      const candidate = path.resolve(process.cwd(), 'src', sub);
      if (fs.existsSync(candidate + '.ts')) {
        return loadTsModule(path.relative(process.cwd(), candidate + '.ts'));
      }
    }
    return require(spec);
  };

  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${transpiled.outputText}\n})`, {
    filename: fullPath,
  });
  fn.runInThisContext()(mod.exports, localRequire, mod, fullPath, dir);
  return mod.exports;
}

const { BRAKE_CHAMBERS } = loadTsModule('src/lib/data.ts');
const { LOCAL_TO_SANITY_SLUG } = loadTsModule('src/lib/slugMapping.ts');

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 'gt5606kp';
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';
const apiVersion = process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2024-01-01';

let token = process.env.SANITY_API_WRITE_TOKEN;
if (!token) {
  try {
    const envFile = fs.readFileSync(path.resolve(process.cwd(), '.env.local'), 'utf-8');
    const match = envFile.match(/SANITY_API_WRITE_TOKEN=([^\r\n]+)/);
    if (match) token = match[1].trim().replace(/^["']|["']$/g, '');
  } catch {}
}

if (!token) {
  console.error('Missing SANITY_API_WRITE_TOKEN in environment or .env.local');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion,
  token,
  useCdn: false,
});

function cleanObj(obj) {
  if (Array.isArray(obj)) {
    return obj.map(cleanObj).filter((v) => v !== undefined);
  }
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (v !== undefined) {
        out[k] = cleanObj(v);
      }
    }
    return out;
  }
  return obj;
}

async function main() {
  console.log(`Syncing ${BRAKE_CHAMBERS.length} brake chambers to Sanity (${projectId}/${dataset})...`);

  const existingDocs = await client.fetch(
    `*[_type == "product"]{ _id, "slug": slug.current, images, seo, publishedAt }`
  );
  const existingBySlug = new Map();
  for (const doc of existingDocs) {
    if (doc.slug) existingBySlug.set(doc.slug, doc);
  }
  console.log(`Found ${existingDocs.length} existing product documents in Sanity.`);

  let transaction = client.transaction();
  let batchCount = 0;

  for (const chamber of BRAKE_CHAMBERS) {
    const canonicalSlug = LOCAL_TO_SANITY_SLUG[chamber.slug] || chamber.slug;
    const existing = existingBySlug.get(canonicalSlug);
    const docId = existing?._id || `product-${canonicalSlug}`;

    const oemPartNumbers = (chamber.oemPartNumbers || []).map((o, idx) => ({
      _type: 'oemPart',
      _key: `oem-${idx}-${(o.partNumber || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}`,
      brand: o.brand,
      partNumber: o.partNumber,
      notes: o.notes,
    }));

    const doc = cleanObj({
      _id: docId,
      _type: 'product',
      name: chamber.name,
      slug: { _type: 'slug', current: canonicalSlug },
      category: chamber.category,
      type: chamber.type,
      modelDesignation: chamber.modelDesignation,
      brakingMethod: chamber.brakingMethod,
      strokeSize: chamber.strokeSize,
      strokeInch: chamber.strokeInch,
      pushRodLengthInch: chamber.pushRodLengthInch,
      dutySpec: chamber.dutySpec,
      mountType: chamber.mountType,
      application: chamber.application,
      material: chamber.material,
      brandSlug: chamber.brandSlug || 'brc',
      description: chamber.description,
      includedItems: chamber.includedItems,
      specifications: chamber.specifications,
      oemPartNumbers,
      crossReferenceBrands: chamber.crossReferenceBrands,
      hiddenSearchTags: chamber.hiddenSearchTags,
      galleryUrls: chamber.galleryUrls,
      ...(existing?.images ? { images: existing.images } : {}),
      priceUSD: chamber.priceUSD,
      moq: chamber.moq || 50,
      palletQuantity: chamber.palletQuantity || 120,
      stock: chamber.stock || 200,
      publishedAt: existing?.publishedAt || chamber.publishedAt || new Date().toISOString(),
      seo: existing?.seo?.metaTitle || existing?.seo?.metaDescription
        ? existing.seo
        : chamber.seo
          ? {
              _type: 'seo',
              metaTitle: chamber.seo.metaTitle,
              metaDescription: chamber.seo.metaDescription,
              keywords: chamber.seo.keywords,
            }
          : {
              _type: 'seo',
              metaTitle: chamber.name.length > 60 ? `${chamber.modelDesignation || chamber.type} ${chamber.category} (${chamber.oemPartNumbers?.[0]?.partNumber || chamber.slug.split('-').slice(-2).join(' ')}) | BRC` : `${chamber.name} | BRC`,
              metaDescription: `Factory-direct ${chamber.name}. Verified OEM interchange & IATF 16949 quality.`,
              keywords: [chamber.type, chamber.category, ...(chamber.crossReferenceBrands || [])].slice(0, 8),
            },
    });

    transaction = transaction.createOrReplace(doc);
    batchCount++;

    if (batchCount % 40 === 0) {
      await transaction.commit();
      console.log(`  Committed ${batchCount} products...`);
      transaction = client.transaction();
    }
  }

  if (batchCount % 40 !== 0) {
    await transaction.commit();
  }

  console.log(`Successfully synced all ${batchCount} products to Sanity!`);
}

main().catch((err) => {
  console.error('Sanity sync failed:', err);
  process.exit(1);
});
