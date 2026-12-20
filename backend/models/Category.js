import mongoose from 'mongoose';

const categorySchema = new mongoose.Schema(
  {
    externalId: { type: Number },
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true },
    thumbnailUrl: { type: String },
  },
  { timestamps: true, strict: false }
);

export default mongoose.model('Category', categorySchema);
