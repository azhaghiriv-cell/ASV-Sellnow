import { Router } from 'express';
import Brand from '../models/Brand.js';
import DeviceModel from '../models/DeviceModel.js';
import { isMongoConnected } from '../config/db.js';
import { getBrands, getModels } from '../services/catalogStore.js';
import { isCloudinaryConfigured, uploadImageToCloudinary } from '../services/cloudinary.js';

const router = Router();

function toSlug(str) {
  return String(str || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function toEnumName(str) {
  return String(str || '')
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/(^_|_$)/g, '');
}

router.get('/devices', async (req, res, next) => {
  try {
    const categorySlug = req.query.category || 'sell-old-phone';
    const brandSlug = req.query.brand || '';
    const search = String(req.query.search || '').trim();
    const page = Math.max(1, parseInt(req.query.page || '1', 10));
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit || '24', 10)));

    if (isMongoConnected()) {
      const filter = { categorySlug };
      if (brandSlug) filter.brandSlug = brandSlug;
      if (search) filter.name = { $regex: search, $options: 'i' };

      const [total, devices, brands] = await Promise.all([
        DeviceModel.countDocuments(filter),
        DeviceModel.find(filter)
          .sort({ updatedAt: -1, name: 1 })
          .skip((page - 1) * limit)
          .limit(limit)
          .lean(),
        Brand.find({ categorySlug }).sort({ externalId: 1, name: 1 }).lean(),
      ]);

      return res.json({
        devices: devices.map((d) => ({ ...d, id: String(d._id) })),
        total,
        page,
        totalPages: Math.max(1, Math.ceil(total / limit)),
        brands,
      });
    }

    const allDevices = await getModels({ categorySlug, brandSlug, search });
    const brands = await getBrands(categorySlug);
    const total = allDevices.length;
    const start = (page - 1) * limit;
    const devices = allDevices.slice(start, start + limit).map((d) => ({
      ...d,
      id: `${d.categorySlug}-${d.brandSlug}-${d.slug}`,
    }));

    res.json({
      devices,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      brands,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/upload-image', async (req, res, next) => {
  try {
    const { image, folder } = req.body || {};
    if (!image || typeof image !== 'string') {
      return res.status(400).json({ error: 'Image data is required' });
    }
    const url = await uploadImageToCloudinary(image, folder || 'asv-sellnow/devices');
    res.json({ url });
  } catch (err) {
    next(err);
  }
});

router.post('/devices', async (req, res, next) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ error: 'MongoDB must be connected to create devices' });
    }

    const { categorySlug, brandSlug, brandName, seriesName, name, thumbnailUrl, variants } =
      req.body;

    if (!categorySlug || !name) {
      return res.status(400).json({ error: 'Category and device name are required' });
    }

    const resolvedBrandSlug = brandSlug || toSlug(brandName || 'other');
    const resolvedBrandName = brandName || resolvedBrandSlug;
    const slug = `${toSlug(name)}-${Date.now().toString(36).slice(-4)}`;
    const enumName = `${toEnumName(name)}_${Date.now().toString(36).slice(-4)}`;

    const cleanVariants = Array.isArray(variants) && variants.length > 0
      ? variants.map((v, idx) => ({
          externalId: v.externalId || idx + 1,
          label: String(v.label || 'Standard').trim(),
          slug: v.slug || toSlug(v.label || `variant-${idx + 1}`),
          baseMaxPrice: Number(v.baseMaxPrice) || 0,
        }))
      : [
          {
            externalId: 1,
            label: categorySlug === 'sell-old-laptop' ? 'Standard Config' : '128 GB',
            slug: 'standard',
            baseMaxPrice: categorySlug === 'sell-old-laptop' ? 28000 : 18000,
          },
        ];

    let resolvedThumbnailUrl = thumbnailUrl || '';
    if (resolvedThumbnailUrl.startsWith('data:image/') && isCloudinaryConfigured()) {
      resolvedThumbnailUrl = await uploadImageToCloudinary(resolvedThumbnailUrl);
    }

    const created = await DeviceModel.create({
      categorySlug,
      brandSlug: resolvedBrandSlug,
      brandName: resolvedBrandName,
      seriesName: seriesName || 'Other',
      name: name.trim(),
      slug,
      enumName,
      thumbnailUrl: resolvedThumbnailUrl,
      variants: cleanVariants,
    });

    const obj = created.toObject();
    res.status(201).json({ ...obj, id: String(obj._id) });
  } catch (err) {
    next(err);
  }
});

router.patch('/devices/:id', async (req, res, next) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ error: 'MongoDB must be connected to edit devices' });
    }

    const { id } = req.params;
    const { name, brandSlug, brandName, seriesName, thumbnailUrl, variants } = req.body;

    const update = {};
    if (name !== undefined) update.name = String(name).trim();
    if (brandSlug !== undefined) update.brandSlug = brandSlug;
    if (brandName !== undefined) update.brandName = brandName;
    if (seriesName !== undefined) update.seriesName = seriesName;
    if (thumbnailUrl !== undefined) {
      update.thumbnailUrl =
        typeof thumbnailUrl === 'string' &&
        thumbnailUrl.startsWith('data:image/') &&
        isCloudinaryConfigured()
          ? await uploadImageToCloudinary(thumbnailUrl)
          : thumbnailUrl;
    }
    if (Array.isArray(variants)) {
      update.variants = variants.map((v, idx) => ({
        externalId: v.externalId || idx + 1,
        label: String(v.label || 'Standard').trim(),
        slug: v.slug || toSlug(v.label || `variant-${idx + 1}`),
        baseMaxPrice: Number(v.baseMaxPrice) || 0,
      }));
    }

    const updated = await DeviceModel.findByIdAndUpdate(id, { $set: update }, { new: true }).lean();
    if (!updated) {
      return res.status(404).json({ error: 'Device not found' });
    }

    res.json({ ...updated, id: String(updated._id) });
  } catch (err) {
    next(err);
  }
});

router.delete('/devices/:id', async (req, res, next) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({ error: 'MongoDB must be connected to delete devices' });
    }

    const { id } = req.params;
    const deleted = await DeviceModel.findByIdAndDelete(id).lean();
    if (!deleted) {
      return res.status(404).json({ error: 'Device not found' });
    }

    res.json({ success: true, id });
  } catch (err) {
    next(err);
  }
});

export default router;
