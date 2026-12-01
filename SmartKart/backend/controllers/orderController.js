const crypto = require('crypto');
const mongoose = require('mongoose');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

function cleanAddress(address = {}) {
  const fields = ['name', 'phone', 'address', 'city', 'state', 'pincode'];
  const result = {};
  for (const field of fields) result[field] = String(address[field] || '').trim();
  if (fields.some((field) => !result[field])) throw httpError(400, 'Please complete the shipping address.');
  return result;
}

async function buildOrderItems(items) {
  if (!Array.isArray(items) || !items.length) throw httpError(400, 'Your cart is empty.');
  const ids = items.map((item) => item.productId).filter(mongoose.isValidObjectId);
  if (ids.length !== items.length) throw httpError(400, 'One or more products are invalid.');
  const products = await Product.find({ _id: { $in: ids } });
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const orderItems = [];
  for (const item of items) {
    const product = byId.get(String(item.productId));
    const quantity = Number(item.quantity);
    if (!product) throw httpError(404, 'A product in your cart no longer exists.');
    if (!Number.isInteger(quantity) || quantity < 1) throw httpError(400, 'Invalid product quantity.');
    if (product.stock < quantity) throw httpError(409, `${product.name} only has ${product.stock} left in stock.`);
    orderItems.push({ product: product._id, name: product.name, price: product.price, quantity, image: product.image, emoji: product.emoji });
  }
  return orderItems;
}

async function reserveStock(items) {
  const reserved = [];
  for (const item of items) {
    const updated = await Product.findOneAndUpdate({ _id: item.product, stock: { $gte: item.quantity } }, { $inc: { stock: -item.quantity } }, { new: true });
    if (!updated) {
      // Only roll back the items we actually decremented, not the full requested list.
      if (reserved.length) await restoreStock(reserved);
      throw httpError(409, `${item.name} went out of stock. Please refresh your cart.`);
    }
    reserved.push(item);
  }
}

async function restoreStock(items) {
  await Promise.all(items.map((item) => Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })));
}

// Atomically claims one usage slot on a coupon and returns the discount
// it grants against `subtotal`. Using a single findOneAndUpdate with the
// validity conditions baked into the filter (rather than "read, check,
// write") avoids a race where two concurrent orders could both pass a
// usageLimit check and push usedCount over the limit.
async function reserveCoupon(code, subtotal) {
  if (!code) return null;
  const normalized = String(code).trim().toUpperCase();
  const coupon = await Coupon.findOneAndUpdate(
    {
      code: normalized,
      isActive: true,
      expiryDate: { $gte: new Date() },
      minimumPurchase: { $lte: subtotal },
      $expr: { $lt: ['$usedCount', '$usageLimit'] },
    },
    { $inc: { usedCount: 1 } },
    { new: true }
  );
  if (!coupon) throw httpError(400, 'That coupon is invalid, expired, or no longer available.');
  const discount = coupon.discountType === 'percentage' ? (subtotal * coupon.discountValue) / 100 : coupon.discountValue;
  return { code: coupon.code, discount: Math.min(Math.max(discount, 0), subtotal) };
}

async function releaseCoupon(code) {
  if (!code) return;
  await Coupon.updateOne({ code, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
}

const FREE_SHIPPING_THRESHOLD = 999;
const FLAT_SHIPPING_FEE = 49;
function calculateShipping(subtotal) {
  return subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
}

const createOrder = asyncHandler(async (req, res) => {
  const items = await buildOrderItems(req.body.items);
  const shippingAddress = cleanAddress(req.body.shippingAddress);
  const paymentMethod = req.body.paymentMethod === 'razorpay' ? 'razorpay' : 'cod';
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const requestedCoupon = req.body.couponCode ? String(req.body.couponCode).trim().toUpperCase() : '';

  await reserveStock(items);
  let stockReserved = true;
  let couponReserved = false;
  let order;
  try {
    let appliedCoupon = null;
    if (requestedCoupon) {
      appliedCoupon = await reserveCoupon(requestedCoupon, subtotal);
      couponReserved = true;
    }
    const discount = appliedCoupon?.discount || 0;
    const shipping = calculateShipping(subtotal);
    const total = Math.max(subtotal - discount + shipping, 0);

    order = await Order.create({
      user: req.user.userId,
      items,
      shippingAddress,
      subtotal,
      shipping,
      discount,
      couponCode: appliedCoupon?.code || '',
      total,
      paymentMethod,
      stockRestored: false,
      couponReleased: false,
      statusHistory: [{ status: 'processing', note: 'Order placed successfully.' }],
      estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    });

    if (paymentMethod === 'razorpay') {
      if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
        throw httpError(503, 'Razorpay is not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env.');
      }
      const Razorpay = require('razorpay');
      const razorpay = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
      const razorpayOrder = await razorpay.orders.create({ amount: Math.round(total * 100), currency: 'INR', receipt: String(order._id) });
      order.razorpayOrderId = razorpayOrder.id;
      await order.save();
      return res.status(201).json({ order, razorpay: { keyId: process.env.RAZORPAY_KEY_ID, orderId: razorpayOrder.id, amount: razorpayOrder.amount, currency: razorpayOrder.currency } });
    }

    order.paymentStatus = 'pending';
    await order.save();
    return res.status(201).json({ order, message: 'Order placed successfully.' });
  } catch (error) {
    if (stockReserved) {
      await restoreStock(items);
      stockReserved = false;
    }
    if (couponReserved) {
      await releaseCoupon(requestedCoupon);
      couponReserved = false;
    }
    if (order && order.isNew === false && order.paymentMethod === 'razorpay' && order.paymentStatus !== 'paid') {
      order.paymentStatus = 'failed';
      order.orderStatus = 'cancelled';
      order.stockRestored = true;
      order.couponReleased = true;
      await order.save().catch(() => {});
    }
    throw error;
  }
});

const verifyPayment = asyncHandler(async (req, res) => {
  const { orderId, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
  const order = await Order.findOne({ _id: orderId, user: req.user.userId });
  if (!order) throw httpError(404, 'Order not found.');
  if (!order.razorpayOrderId || order.razorpayOrderId !== razorpayOrderId) throw httpError(400, 'Invalid Razorpay order.');
  const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(`${razorpayOrderId}|${razorpayPaymentId}`).digest('hex');
  if (expected !== razorpaySignature) {
    order.paymentStatus = 'failed';
    if (!order.stockRestored) {
      await restoreStock(order.items);
      order.stockRestored = true;
    }
    if (!order.couponReleased && order.couponCode) {
      await releaseCoupon(order.couponCode);
      order.couponReleased = true;
    }
    await order.save();
    throw httpError(400, 'Payment verification failed.');
  }
  order.paymentStatus = 'paid';
  order.razorpayPaymentId = razorpayPaymentId;
  order.orderStatus = 'confirmed';
  order.statusHistory.push({ status: 'confirmed', note: 'Payment received and order confirmed.' });
  await order.save();
  res.json({ message: 'Payment verified and order confirmed.', order });
});

const abandonPayment = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user.userId });
  if (!order) throw httpError(404, 'Order not found.');
  if (order.paymentMethod !== 'razorpay') throw httpError(400, 'This order does not use Razorpay.');
  if (order.paymentStatus === 'paid') throw httpError(400, 'A paid order cannot be abandoned.');

  if (!order.stockRestored) {
    await restoreStock(order.items);
    order.stockRestored = true;
  }
  if (!order.couponReleased && order.couponCode) {
    await releaseCoupon(order.couponCode);
    order.couponReleased = true;
  }
  order.paymentStatus = 'failed';
  order.orderStatus = 'cancelled';
  order.statusHistory.push({ status: 'cancelled', note: 'Payment was not completed and the order was cancelled.' });
  await order.save();
  res.json({ message: 'Unpaid order cancelled and stock restored.', order });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user.userId }).sort({ createdAt: -1 }).lean();
  res.json(orders);
});

const cancelOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user.userId });
  if (!order) throw httpError(404, 'Order not found.');
  if (!['processing', 'confirmed'].includes(order.orderStatus)) throw httpError(400, 'This order can no longer be cancelled.');
  order.orderStatus = 'cancelled';
  order.statusHistory.push({ status: 'cancelled', note: 'Order cancelled by customer.' });
  // Stock must be restored whenever a cancelled order hasn't already had
  // it restored — regardless of paymentStatus. The previous condition
  // (`paymentStatus !== 'paid'`) meant a customer who prepaid via
  // Razorpay and then cancelled while still 'processing'/'confirmed'
  // would never get their stock released back into inventory.
  if (!order.stockRestored) {
    await restoreStock(order.items);
    order.stockRestored = true;
  }
  if (!order.couponReleased && order.couponCode) {
    await releaseCoupon(order.couponCode);
    order.couponReleased = true;
  }
  await order.save();
  res.json({ message: 'Order cancelled.', order });
});

const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user.userId }).lean();
  if (!order) throw httpError(404, 'Order not found.');
  res.json({ orderId: order._id, status: order.orderStatus, estimatedDelivery: order.estimatedDelivery, history: order.statusHistory || [] });
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') throw httpError(403, 'Admin access required.');
  const allowed = ['processing', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled'];
  const { status, note = '' } = req.body;
  if (!allowed.includes(status)) throw httpError(400, 'Invalid order status.');
  const order = await Order.findById(req.params.id);
  if (!order) throw httpError(404, 'Order not found.');
  order.orderStatus = status;
  order.statusHistory.push({ status, note });
  await order.save();
  res.json({ message: 'Order status updated.', order });
});

module.exports = { createOrder, verifyPayment, abandonPayment, getMyOrders, cancelOrder, trackOrder, updateOrderStatus };
