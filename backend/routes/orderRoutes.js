import crypto from 'crypto';
import { Router } from 'express';
import PickupOrder from '../models/PickupOrder.js';
import Employee from '../models/Employee.js';
import { isMongoConnected } from '../config/db.js';
import { getModelWithVariants } from '../services/catalogStore.js';
import { calculateResaleQuote } from '../services/pricingEngine.js';

const router = Router();
const otpStore = new Map();
const verifiedTokens = new Map();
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

// Generate random 4-digit OTP on site
router.post('/auth/send-otp', (req, res) => {
  const { phone } = req.body;
  if (!phone || !/^\d{10}$/.test(String(phone))) {
    return res.status(400).json({ error: 'Enter a valid 10-digit mobile number' });
  }
  const otp = String(Math.floor(1000 + Math.random() * 9000));
  otpStore.set(String(phone), { otp, expiresAt: Date.now() + 5 * 60 * 1000 });
  res.json({
    success: true,
    message: `OTP generated for +91 ${phone}`,
    generatedOtp: otp,
  });
});

router.post('/auth/verify-otp', (req, res) => {
  const { phone, otp, name } = req.body;
  const normalizedPhone = String(phone || '').trim();
  const normalizedOtp = String(otp || '').trim();
  const normalizedName = String(name || '').trim();
  const record = otpStore.get(normalizedPhone);

  if (!record || record.otp !== normalizedOtp || Date.now() > record.expiresAt) {
    return res.status(401).json({ error: 'Invalid or expired OTP. Please check and try again.' });
  }

  otpStore.delete(normalizedPhone);
  const otpToken = crypto.randomBytes(16).toString('hex');
  verifiedTokens.set(otpToken, {
    phone: normalizedPhone,
    name: normalizedName,
    expiresAt: Date.now() + 30 * 60 * 1000,
  });

  res.json({
    success: true,
    otpToken,
    user: { phone: normalizedPhone, name: normalizedName },
  });
});

// Create pickup order with server-verified OTP & pricing
router.post('/orders', async (req, res, next) => {
  try {
    const {
      categorySlug,
      brandSlug,
      modelSlug,
      variantSlug,
      city,
      evaluation,
      customer,
      otpToken,
    } = req.body;

    if (!customer?.name || !customer?.phone || !customer?.address || !customer?.pincode) {
      return res.status(400).json({ error: 'Missing required customer pickup details' });
    }

    const tokenRecord = otpToken ? verifiedTokens.get(otpToken) : null;
    if (
      !tokenRecord ||
      tokenRecord.phone !== String(customer.phone).trim() ||
      Date.now() > tokenRecord.expiresAt
    ) {
      return res.status(401).json({
        error: 'OTP verification required. Please verify your OTP before placing the order.',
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
      status: 'Order Received',
      otpVerified: true,
      pickupOtp: null,
      pickupOtpExpiresAt: null,
      pickupVerified: false,
      assignedEmployee: { id: null, name: null, phone: null },
      createdAt: new Date().toISOString(),
    };

    verifiedTokens.delete(otpToken);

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

router.get('/orders', async (_req, res, next) => {
  try {
    if (isMongoConnected()) {
      const list = await PickupOrder.find().sort({ createdAt: -1 }).limit(50).lean();
      return res.json(list);
    }
    res.json([...memoryOrders].reverse());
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
