import mongoose from 'mongoose';

const pickupOrderSchema = new mongoose.Schema(
  {
    orderCode: { type: String, required: true, unique: true },
    categorySlug: { type: String, required: true },
    brandName: { type: String, required: true },
    modelName: { type: String, required: true },
    modelSlug: { type: String, required: true },
    variantLabel: { type: String, required: true },
    city: { type: String, default: 'Chennai' },
    evaluation: {
      screening: { type: mongoose.Schema.Types.Mixed, default: {} },
      warrantyTier: { type: String, default: 'out_of_warranty' },
      physical: { type: mongoose.Schema.Types.Mixed, default: {} },
      hardwareIssues: [{ type: String }],
      accessories: [{ type: String }],
    },
    pricing: {
      baseMaxPrice: Number,
      warrantyDeduction: Number,
      conditionDeduction: Number,
      hardwareDeduction: Number,
      accessoryDeduction: Number,
      finalPrice: Number,
    },
    customer: {
      name: { type: String, required: true },
      phone: { type: String, required: true },
      address: { type: String, required: true },
      pincode: { type: String, required: true },
      pickupSlot: { type: String, required: true },
      payoutMethod: { type: String, enum: ['UPI', 'Bank Transfer'], default: 'UPI' },
      payoutAccount: { type: String, default: '' },
    },
    deviceDetails: {
      imei: { type: String, default: '' },
      photoUrl: { type: String, default: '' },
    },
    status: { type: String, default: 'Order Received' },
    otpVerified: { type: Boolean, default: true },
    pickupOtp: { type: String, default: null },
    pickupOtpExpiresAt: { type: Date, default: null },
    pickupVerified: { type: Boolean, default: false },
    assignedEmployee: {
      id: { type: String, default: null },
      name: { type: String, default: null },
      phone: { type: String, default: null },
    },
  },
  { timestamps: true }
);

export default mongoose.model('PickupOrder', pickupOrderSchema);
