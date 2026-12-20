import { Router } from 'express';
import {
  getCategories,
  getBrands,
  getModels,
  getModelWithVariants,
  searchCatalog,
} from '../services/catalogStore.js';

const router = Router();

router.get('/categories', async (_req, res, next) => {
  try {
    const categories = await getCategories();
    res.json(categories);
  } catch (err) {
    next(err);
  }
});

router.get('/brands', async (req, res, next) => {
  try {
    const { category } = req.query;
    const brands = await getBrands(category);
    res.json(brands);
  } catch (err) {
    next(err);
  }
});

router.get('/models', async (req, res, next) => {
  try {
    const { category, brand, series, search } = req.query;
    const models = await getModels({
      categorySlug: category,
      brandSlug: brand,
      series,
      search,
    });
    res.json(models);
  } catch (err) {
    next(err);
  }
});

router.get('/models/:categorySlug/:brandSlug/:modelSlug', async (req, res, next) => {
  try {
    const { categorySlug, brandSlug, modelSlug } = req.params;
    const model = await getModelWithVariants(categorySlug, brandSlug, modelSlug);
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }
    res.json(model);
  } catch (err) {
    next(err);
  }
});

router.get('/search', async (req, res, next) => {
  try {
    const results = await searchCatalog(req.query.q);
    res.json(results);
  } catch (err) {
    next(err);
  }
});

export default router;
