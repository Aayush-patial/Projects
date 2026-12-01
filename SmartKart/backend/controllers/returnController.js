const ReturnRequest = require('../models/ReturnRequest');
const Order = require('../models/Order');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

const create = asyncHandler(async (req, res) => {
  const { orderId, items, reason, description = '', evidenceImages = [] } = req.body;
  const order = await Order.findOne({ _id: orderId, user: req.user.userId });
  if (!order) throw httpError(404, 'Order not found.');
  if (order.orderStatus !== 'delivered') throw httpError(400, 'Only delivered orders can be returned.');
  if (await ReturnRequest.exists({ order: orderId, status: { $nin: ['rejected', 'refunded'] } })) throw httpError(409, 'An active return request already exists.');
  if (!Array.isArray(items) || !items.length || !reason?.trim()) throw httpError(400, 'Items and return reason are required.');
  const request = await ReturnRequest.create({ order: orderId, user: req.user.userId, items, reason, description, evidenceImages, refundAmount: order.total });
  res.status(201).json({ message: 'Return request submitted.', request });
});

const mine = asyncHandler(async (req, res) => {
  const returns = await ReturnRequest.find({ user: req.user.userId }).populate('order').sort({ createdAt: -1 }).lean();
  res.json({ returns });
});

const all = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') throw httpError(403, 'Admin access required.');
  const returns = await ReturnRequest.find().populate('user', 'name email').populate('order').sort({ createdAt: -1 }).lean();
  res.json({ returns });
});

const update = asyncHandler(async (req, res) => {
  if (req.user.role !== 'admin') throw httpError(403, 'Admin access required.');
  const allowed = ['approved', 'rejected', 'picked_up', 'received', 'refunded'];
  if (!allowed.includes(req.body.status)) throw httpError(400, 'Invalid return status.');
  const r = await ReturnRequest.findByIdAndUpdate(req.params.id, { status: req.body.status, adminNote: req.body.adminNote || '' }, { new: true });
  if (!r) throw httpError(404, 'Return request not found.');
  res.json({ message: 'Return status updated.', request: r });
});

module.exports = { create, mine, all, update };
