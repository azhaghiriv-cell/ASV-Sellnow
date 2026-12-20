import { Router } from 'express';
import PickupOrder from '../models/PickupOrder.js';
import Employee from '../models/Employee.js';
import OtpRecord from '../models/OtpRecord.js';
import { isMongoConnected } from '../config/db.js';
import { getModelWithVariants } from '../services/catalogStore.js';
import { calculateResaleQuote } from '../services/pricingEngine.js';
import { requireUserAuth, sendSmsOtp, signJwt } from '../services/authService.js';
import { isCloudinaryConfigured, uploadImageToCloudinary } from '../services/cloudinary.js';

const router = Router();
const otpStore = new Map();
const memoryOrders = [];
const memoryEmployees = [];

const ALLOWED_STATUSES = [
  'Order Received',
  'Pickup Scheduled',
  'Picked Up',
  'Pickup Pending OTP',
  'Pickup Successful',
  'Cancelled',
];

function sanitizeOrderForAdmin(order) {
  const { pickupOtp, pickupOtpExpiresAt, ...rest } = order;
  return rest;
}

// Generate random 4-digit OTP (sends SMS if Twilio is configured, otherwise demo OTP)
router.post('/auth/send-otp', async (req, res, next) => {
  try {
    const { phone } = req.body;
    const normalizedPhone = String(phone || '').trim();
    if (!/^\d{10}$/.test(normalizedPhone)) {
      return res.status(400).json({ error: 'Enter a valid 10-digit mobile number' });
    }
    const otp = String(Math.floor(1000 + Math.random() * 9000));
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    if (isMongoConnected()) {
      await OtpRecord.findOneAndUpdate(
        { phone: normalizedPhone },
        { otp, expiresAt },
        { upsert: true, new: true }
      );
    } else {
      otpStore.set(normalizedPhone, { otp, expiresAt: expiresAt.getTime() });
    }

    const delivery = await sendSmsOtp(normalizedPhone, otp);
    res.json({
      success: true,
      message: delivery.smsSent
        ? `OTP sent via SMS to +91 ${normalizedPhone}`
        : `OTP generated for +91 ${normalizedPhone}`,
      smsSent: delivery.smsSent,
      ...(delivery.generatedOtp ? { generatedOtp: delivery.generatedOtp } : {}),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/auth/verify-otp', async (req, res, next) => {
  try {
    const { phone, otp, name } = req.body;
    const normalizedPhone = String(phone || '').trim();
    const normalizedOtp = String(otp || '').trim();
    const normalizedName = String(name || '').trim();

    let isValid = false;
    if (isMongoConnected()) {
      const record = await OtpRecord.findOne({ phone: normalizedPhone }).lean();
      if (record && record.otp === normalizedOtp && Date.now() <= new Date(record.expiresAt).getTime()) {
        isValid = true;
        await OtpRecord.deleteOne({ phone: normalizedPhone });
      }
    } else {
      const record = otpStore.get(normalizedPhone);
      if (record && record.otp === normalizedOtp && Date.now() <= record.expiresAt) {
        isValid = true;
        otpStore.delete(normalizedPhone);
      }
    }

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid or expired OTP. Please check and try again.' });
    }

    const otpToken = signJwt({ role: 'user', phone: normalizedPhone, name: normalizedName });

    res.json({
      success: true,
      otpToken,
      user: { phone: normalizedPhone, name: normalizedName },
    });
  } catch (err) {
    next(err);
  }
});

// Create pickup order with server-verified JWT & pricing
router.post('/orders', requireUserAuth, async (req, res, next) => {
  try {
    const {
      categorySlug,
      brandSlug,
      modelSlug,
      variantSlug,
      city,
      evaluation,
      customer,
      deviceDetails,
    } = req.body;

    if (!customer?.name || !customer?.phone || !customer?.address || !customer?.pincode) {
      return res.status(400).json({ error: 'Missing required customer pickup details' });
    }

    if (req.user.phone !== String(customer.phone).trim()) {
      return res.status(403).json({
        error: 'Phone number does not match your logged-in account.',
      });
    }

    const model = await getModelWithVariants(categorySlug, brandSlug, modelSlug);
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }

    const variant =
      model.variants.find((v) => v.slug === variantSlug) || model.variants[0];

    const pricing = calculateResaleQuote({
      categorySlug,
      baseMaxPrice: variant.baseMaxPrice,
      ...evaluation,
    });

    let photoUrl = String(deviceDetails?.photoUrl || '').trim();
    if (photoUrl.startsWith('data:image/') && isCloudinaryConfigured()) {
      try {
        photoUrl = await uploadImageToCloudinary(photoUrl, 'asv-mobiles/orders');
      } catch {
        // Fallback to storing data URL if Cloudinary upload fails
      }
    }

    const orderDoc = {
      orderCode: `ASV-${Math.floor(100000 + Math.random() * 900000)}`,
      categorySlug,
      brandName: model.brandName,
      modelName: model.name,
      modelSlug: model.slug,
      variantLabel: variant.label,
      city: city || 'Chennai',
      evaluation,
      pricing,
      customer,
      deviceDetails: {
        imei: String(deviceDetails?.imei || '').trim(),
        photoUrl,
      },
      status: 'Order Received',
      otpVerified: true,
      pickupOtp: null,
      pickupOtpExpiresAt: null,
      pickupVerified: false,
      assignedEmployee: { id: null, name: null, phone: null },
      createdAt: new Date().toISOString(),
    };

    if (isMongoConnected()) {
      const saved = await PickupOrder.create(orderDoc);
      return res.status(201).json(saved);
    }

    memoryOrders.push(orderDoc);
    res.status(201).json(orderDoc);
  } catch (err) {
    next(err);
  }
});

// Return only the authenticated user's orders
router.get('/orders', requireUserAuth, async (req, res, next) => {
  try {
    const userPhone = req.user.phone;
    if (isMongoConnected()) {
      const list = await PickupOrder.find({ 'customer.phone': userPhone })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();
      return res.json(list);
    }
    res.json(
      [...memoryOrders]
        .reverse()
        .filter((o) => o.customer?.phone === userPhone)
    );
  } catch (err) {
    next(err);
  }
});

// Allow authenticated user to cancel their own order
router.patch('/orders/:orderCode/cancel', requireUserAuth, async (req, res, next) => {
  try {
    const { orderCode } = req.params;
    const userPhone = req.user.phone;
    const nonCancellable = ['Pickup Successful', 'Completed', 'Cancelled'];

    if (isMongoConnected()) {
      const existing = await PickupOrder.findOne({ orderCode, 'customer.phone': userPhone });
      if (!existing) {
        return res.status(404).json({ error: 'Order not found' });
      }
      if (nonCancellable.includes(existing.status)) {
        return res.status(400).json({ error: `Cannot cancel order with status "${existing.status}"` });
      }
      existing.status = 'Cancelled';
      await existing.save();
      return res.json(existing);
    }

    const order = memoryOrders.find(
      (o) => o.orderCode === orderCode && o.customer?.phone === userPhone
    );
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (nonCancellable.includes(order.status)) {
      return res.status(400).json({ error: `Cannot cancel order with status "${order.status}"` });
    }
    order.status = 'Cancelled';
    res.json(order);
  } catch (err) {
    next(err);
  }
});

// Allow authenticated user to reschedule their own order's pickup slot
router.patch('/orders/:orderCode/reschedule', requireUserAuth, async (req, res, next) => {
  try {
    const { orderCode } = req.params;
    const pickupSlot = String(req.body?.pickupSlot || '').trim();
    const userPhone = req.user.phone;

    if (!pickupSlot) {
      return res.status(400).json({ error: 'Pickup slot is required' });
    }

    const nonEditable = ['Pickup Successful', 'Completed', 'Cancelled'];

    if (isMongoConnected()) {
      const existing = await PickupOrder.findOne({ orderCode, 'customer.phone': userPhone });
      if (!existing) {
        return res.status(404).json({ error: 'Order not found' });
      }
      if (nonEditable.includes(existing.status)) {
        return res.status(400).json({ error: `Cannot reschedule order with status "${existing.status}"` });
      }
      existing.customer.pickupSlot = pickupSlot;
      if (existing.status === 'Order Received') {
        existing.status = 'Pickup Scheduled';
      }
      await existing.save();
      return res.json(existing);
    }

    const order = memoryOrders.find(
      (o) => o.orderCode === orderCode && o.customer?.phone === userPhone
    );
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (nonEditable.includes(order.status)) {
      return res.status(400).json({ error: `Cannot reschedule order with status "${order.status}"` });
    }
    order.customer.pickupSlot = pickupSlot;
    if (order.status === 'Order Received') {
      order.status = 'Pickup Scheduled';
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
});

// Admin Panel endpoints
router.get('/admin/orders', async (_req, res, next) => {
  try {
    const rawOrders = isMongoConnected()
      ? await PickupOrder.find().sort({ createdAt: -1 }).limit(200).lean()
      : [...memoryOrders].reverse();

    const orders = rawOrders.map(sanitizeOrderForAdmin);

    const stats = {
      totalOrders: orders.length,
      orderReceived: orders.filter((o) => o.status === 'Order Received').length,
      scheduled: orders.filter(
        (o) => o.status === 'Pickup Scheduled' || o.status === 'Scheduled' || o.status === 'Pickup Pending OTP'
      ).length,
      completed: orders.filter(
        (o) => o.status === 'Pickup Successful' || o.status === 'Completed'
      ).length,
      totalValue: orders.reduce((sum, o) => sum + (o.pricing?.finalPrice || 0), 0),
    };

    res.json({ orders, stats });
  } catch (err) {
    next(err);
  }
});

router.patch('/admin/orders/:orderCode/status', async (req, res, next) => {
  try {
    const { orderCode } = req.params;
    const { status } = req.body;

    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Invalid order status' });
    }

    if (status === 'Pickup Successful') {
      return res.status(400).json({
        error: 'Pickup OTP verification is required to mark order as Pickup Successful.',
      });
    }

    // Selecting Picked Up / Pickup Pending OTP generates a 4-digit OTP for the user
    const isInitiatingPickup = status === 'Picked Up' || status === 'Pickup Pending OTP';
    const nextStatus = isInitiatingPickup ? 'Pickup Pending OTP' : status;
    const updateFields = isInitiatingPickup
      ? {
          status: nextStatus,
          pickupOtp: String(Math.floor(1000 + Math.random() * 9000)),
          pickupOtpExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
          pickupVerified: false,
        }
      : { status: nextStatus };

    if (isMongoConnected()) {
      const updated = await PickupOrder.findOneAndUpdate(
        { orderCode },
        updateFields,
        { new: true }
      ).lean();
      if (!updated) {
        return res.status(404).json({ error: 'Order not found' });
      }
      return res.json({
        ...sanitizeOrderForAdmin(updated),
        pickupOtpSent: isInitiatingPickup,
      });
    }

    const order = memoryOrders.find((o) => o.orderCode === orderCode);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    Object.assign(order, updateFields);
    res.json({
      ...sanitizeOrderForAdmin(order),
      pickupOtpSent: isInitiatingPickup,
    });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/orders/:orderCode/verify-pickup', async (req, res, next) => {
  try {
    const { orderCode } = req.params;
    const otp = String(req.body?.otp || '').trim();

    if (!otp) {
      return res.status(400).json({ error: 'Please enter the 4-digit Pickup OTP' });
    }

    if (isMongoConnected()) {
      const order = await PickupOrder.findOne({ orderCode });
      if (!order) {
        return res.status(404).json({ error: 'Order not found' });
      }
      if (!order.pickupOtp || order.pickupOtp !== otp) {
        return res.status(401).json({ error: 'Invalid Pickup OTP. Please check with the user.' });
      }
      if (order.pickupOtpExpiresAt && Date.now() > new Date(order.pickupOtpExpiresAt).getTime()) {
        return res.status(401).json({ error: 'Pickup OTP expired. Please resend Pickup OTP.' });
      }

      order.status = 'Pickup Successful';
      order.pickupVerified = true;
      order.pickupOtp = null;
      order.pickupOtpExpiresAt = null;
      await order.save();

      return res.json({
        success: true,
        message: 'Pickup Successful',
        order: sanitizeOrderForAdmin(order.toObject()),
      });
    }

    const order = memoryOrders.find((o) => o.orderCode === orderCode);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    if (!order.pickupOtp || order.pickupOtp !== otp) {
      return res.status(401).json({ error: 'Invalid Pickup OTP. Please check with the user.' });
    }
    if (order.pickupOtpExpiresAt && Date.now() > new Date(order.pickupOtpExpiresAt).getTime()) {
      return res.status(401).json({ error: 'Pickup OTP expired. Please resend Pickup OTP.' });
    }

    order.status = 'Pickup Successful';
    order.pickupVerified = true;
    order.pickupOtp = null;
    order.pickupOtpExpiresAt = null;

    res.json({
      success: true,
      message: 'Pickup Successful',
      order: sanitizeOrderForAdmin(order),
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/admin/orders/:orderCode', async (req, res, next) => {
  try {
    const { orderCode } = req.params;

    if (isMongoConnected()) {
      const deleted = await PickupOrder.findOneAndDelete({ orderCode }).lean();
      if (!deleted) {
        return res.status(404).json({ error: 'Order not found' });
      }
      return res.json({ success: true, orderCode });
    }

    const idx = memoryOrders.findIndex((o) => o.orderCode === orderCode);
    if (idx === -1) {
      return res.status(404).json({ error: 'Order not found' });
    }
    memoryOrders.splice(idx, 1);
    res.json({ success: true, orderCode });
  } catch (err) {
    next(err);
  }
});

// Admin Employee Management & Assignment
router.get('/admin/employees', async (_req, res, next) => {
  try {
    if (isMongoConnected()) {
      const list = await Employee.find().sort({ createdAt: -1 }).lean();
      return res.json(list.map((e) => ({ ...e, id: String(e._id) })));
    }
    res.json([...memoryEmployees].reverse());
  } catch (err) {
    next(err);
  }
});

router.post('/admin/employees', async (req, res, next) => {
  try {
    const name = String(req.body?.name || '').trim();
    const phone = String(req.body?.phone || '').trim();

    if (!name) {
      return res.status(400).json({ error: 'Employee name is required' });
    }
    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({ error: 'Enter a valid 10-digit employee phone number' });
    }

    if (isMongoConnected()) {
      const created = await Employee.create({ name, phone });
      const obj = created.toObject();
      return res.status(201).json({ ...obj, id: String(obj._id) });
    }

    const emp = {
      id: `emp-${crypto.randomBytes(6).toString('hex')}`,
      name,
      phone,
      active: true,
      createdAt: new Date().toISOString(),
    };
    memoryEmployees.push(emp);
    res.status(201).json(emp);
  } catch (err) {
    next(err);
  }
});

router.delete('/admin/employees/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (isMongoConnected()) {
      const deleted = await Employee.findByIdAndDelete(id).lean();
      if (!deleted) {
        return res.status(404).json({ error: 'Employee not found' });
      }
      return res.json({ success: true, id });
    }

    const idx = memoryEmployees.findIndex((e) => e.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    memoryEmployees.splice(idx, 1);
    res.json({ success: true, id });
  } catch (err) {
    next(err);
  }
});

router.patch('/admin/orders/:orderCode/assign', async (req, res, next) => {
  try {
    const { orderCode } = req.params;
    const { employeeId } = req.body;

    let assignedEmployee = { id: null, name: null, phone: null };

    if (employeeId) {
      if (isMongoConnected()) {
        const emp = await Employee.findById(employeeId).lean();
        if (!emp) {
          return res.status(404).json({ error: 'Employee not found' });
        }
        assignedEmployee = { id: String(emp._id), name: emp.name, phone: emp.phone };
      } else {
        const emp = memoryEmployees.find((e) => e.id === employeeId);
        if (!emp) {
          return res.status(404).json({ error: 'Employee not found' });
        }
        assignedEmployee = { id: emp.id, name: emp.name, phone: emp.phone };
      }
    }

    if (isMongoConnected()) {
      const updated = await PickupOrder.findOneAndUpdate(
        { orderCode },
        { assignedEmployee },
        { new: true }
      ).lean();
      if (!updated) {
        return res.status(404).json({ error: 'Order not found' });
      }
      return res.json(sanitizeOrderForAdmin(updated));
    }

    const order = memoryOrders.find((o) => o.orderCode === orderCode);
    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }
    order.assignedEmployee = assignedEmployee;
    res.json(sanitizeOrderForAdmin(order));
  } catch (err) {
    next(err);
  }
});

export default router;
