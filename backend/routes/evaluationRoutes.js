import { Router } from 'express';
import { EVALUATION_RULES } from '../data/evaluationRules.js';
import { getModelWithVariants } from '../services/catalogStore.js';
import { calculateResaleQuote } from '../services/pricingEngine.js';

const router = Router();

router.get('/rules/:categorySlug', (req, res) => {
  const rules = EVALUATION_RULES[req.params.categorySlug];
  if (!rules) {
    return res.status(404).json({ error: 'Category rules not found' });
  }
  res.json(rules);
});

router.post('/calculate', async (req, res, next) => {
  try {
    const {
      categorySlug,
      brandSlug,
      modelSlug,
      variantSlug,
      screening,
      warrantyTier,
      physical,
      hardwareIssues,
      accessories,
    } = req.body;

    const model = await getModelWithVariants(categorySlug, brandSlug, modelSlug);
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }

    const variant =
      model.variants.find((v) => v.slug === variantSlug) || model.variants[0];
    if (!variant) {
      return res.status(400).json({ error: 'No variant found for this model' });
    }

    const pricing = calculateResaleQuote({
      categorySlug,
      baseMaxPrice: variant.baseMaxPrice,
      screening,
      warrantyTier,
      physical,
      hardwareIssues,
      accessories,
    });

    res.json({
      model: {
        name: model.name,
        slug: model.slug,
        brandName: model.brandName,
        thumbnailUrl: model.thumbnailUrl,
      },
      variant,
      pricing,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
