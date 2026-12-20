import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    externalId: Number,
    label: { type: String, required: true },
    slug: { type: String, required: true },
    baseMaxPrice: { type: Number, required: true },
  },
  { _id: false }
);

const deviceModelSchema = new mongoose.Schema(
  {
    categorySlug: { type: String, required: true, index: true },
    brandSlug: { type: String, required: true, index: true },
    brandName: { type: String, required: true },
    seriesId: { type: Number },
    seriesName: { type: String, default: 'Other' },
    name: { type: String, required: true },
    slug: { type: String, required: true, index: true },
    enumName: { type: String, required: true },
    thumbnailUrl: { type: String },
    variants: [variantSchema],
    variantsSyncedAt: { type: Date },
  },
  { timestamps: true }
);

deviceModelSchema.index({ categorySlug: 1, brandSlug: 1, slug: 1 });

export default mongoose.model('DeviceModel', deviceModelSchema);
