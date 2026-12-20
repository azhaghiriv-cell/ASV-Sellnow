import mongoose from 'mongoose';

const seriesSchema = new mongoose.Schema(
  {
    id: Number,
    name: String,
    enumName: String,
  },
  { _id: false }
);

const brandSchema = new mongoose.Schema(
  {
    externalId: { type: Number },
    categorySlug: { type: String, required: true, index: true },
    name: { type: String, required: true },
    slug: { type: String, required: true, index: true },
    enumName: { type: String },
    thumbnailUrl: { type: String },
    series: [seriesSchema],
    modelCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

brandSchema.index({ categorySlug: 1, slug: 1 }, { unique: true });

export default mongoose.model('Brand', brandSchema);
