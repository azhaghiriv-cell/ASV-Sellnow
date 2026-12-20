import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import Brand from '../models/Brand.js';
import Category from '../models/Category.js';
import DeviceModel from '../models/DeviceModel.js';
import { isMongoConnected } from '../config/db.js';
import { fetchLiveVariantsFromDofy } from './dofySync.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CATALOG_PATH = path.join(__dirname, '..', 'data', 'catalog.json');

let memoryCatalog = null;

function loadCatalogJson() {
  if (!memoryCatalog) {
    const raw = fs.readFileSync(CATALOG_PATH, 'utf-8');
    memoryCatalog = JSON.parse(raw);
  }
  return memoryCatalog;
}

/**
 * Seeds MongoDB from catalog.json if collections are empty.
 */
export async function initCatalogStore() {
  const catalog = loadCatalogJson();
  if (!isMongoConnected()) {
    console.log(
      `Catalog loaded in-memory: ${catalog.brands.length} brands, ${catalog.models.length} models`
    );
    return;
  }

  const categoryCount = await Category.countDocuments();
  if (categoryCount === 0 && catalog.categories?.length) {
    await Category.insertMany(catalog.categories, { ordered: false });
    console.log(`Seeded ${catalog.categories.length} categories into MongoDB`);
  }

  const brandCount = await Brand.countDocuments();
  if (brandCount === 0) {
    await Brand.insertMany(catalog.brands, { ordered: false });
    console.log(`Seeded ${catalog.brands.length} brands into MongoDB`);
  }

  const modelCount = await DeviceModel.countDocuments();
  if (modelCount === 0) {
    await DeviceModel.insertMany(catalog.models, { ordered: false });
    console.log(`Seeded ${catalog.models.length} models into MongoDB`);
  }
}

export async function getCategories() {
  if (isMongoConnected()) {
    return Category.find().sort({ id: 1 }).lean();
  }
  const catalog = loadCatalogJson();
  return catalog.categories;
}

export async function getBrands(categorySlug) {
  if (isMongoConnected()) {
    const filter = categorySlug ? { categorySlug } : {};
    return Brand.find(filter).sort({ externalId: 1 }).lean();
  }
  const catalog = loadCatalogJson();
  return catalog.brands.filter((b) => !categorySlug || b.categorySlug === categorySlug);
}

export async function getModels({ categorySlug, brandSlug, series, search }) {
  if (isMongoConnected()) {
    const filter = {};
    if (categorySlug) filter.categorySlug = categorySlug;
    if (brandSlug) filter.brandSlug = brandSlug;
    if (series && series !== 'All') filter.seriesName = series;
    if (search) filter.name = { $regex: search, $options: 'i' };
    return DeviceModel.find(filter).lean();
  }

  const catalog = loadCatalogJson();
  return catalog.models.filter((m) => {
    if (categorySlug && m.categorySlug !== categorySlug) return false;
    if (brandSlug && m.brandSlug !== brandSlug) return false;
    if (series && series !== 'All' && m.seriesName !== series) return false;
    if (search && !m.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });
}

export async function getModelWithVariants(categorySlug, brandSlug, modelSlug) {
  let model = null;

  if (isMongoConnected()) {
    model = await DeviceModel.findOne({ categorySlug, brandSlug, slug: modelSlug }).lean();
  } else {
    const catalog = loadCatalogJson();
    model = catalog.models.find(
      (m) => m.categorySlug === categorySlug && m.brandSlug === brandSlug && m.slug === modelSlug
    );
  }

  if (!model) return null;

  if (!model.variants || model.variants.length === 0) {
    const liveVariants = await fetchLiveVariantsFromDofy(model.enumName);
    if (liveVariants.length > 0) {
      model.variants = liveVariants;
      if (isMongoConnected()) {
        await DeviceModel.updateOne(
          { _id: model._id },
          { $set: { variants: liveVariants, variantsSyncedAt: new Date() } }
        );
      }
    } else {
      // Fallback variant if upstream is unreachable
      model.variants = [
        {
          externalId: 0,
          label: categorySlug === 'sell-old-laptop' ? 'Standard Config' : '128 GB',
          slug: 'standard',
          baseMaxPrice: categorySlug === 'sell-old-laptop' ? 28000 : 18000,
        },
      ];
    }
  }

  return model;
}

export async function searchCatalog(query) {
  const q = (query || '').trim().toLowerCase();
  if (!q) return [];

  if (isMongoConnected()) {
    return DeviceModel.find({
      $or: [
        { name: { $regex: q, $options: 'i' } },
        { brandName: { $regex: q, $options: 'i' } },
      ],
    })
      .limit(12)
      .lean();
  }

  const catalog = loadCatalogJson();
  return catalog.models
    .filter((m) => m.name.toLowerCase().includes(q) || m.brandName.toLowerCase().includes(q))
    .slice(0, 12);
}
