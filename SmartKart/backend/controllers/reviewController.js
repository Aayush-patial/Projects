const mongoose = require('mongoose');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

async function refresh(productId) {
  const s = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Product.findByIdAndUpdate(productId, { averageRating: s[0]?.avg || 0, totalReviews: s[0]?.count || 0 });
}

const list = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.productId)) throw httpError(400, 'Invalid product ID.');
  const reviews = await Review.find({ product: req.params.productId }).populate('user', 'name').sort({ createdAt: -1 }).lean();
  res.json(reviews);
});

const create = asyncHandler(async (req, res) => {
  const { rating, comment = '' } = req.body;
  if (!Number.isInteger(Number(rating)) || rating < 1 || rating > 5) throw httpError(400, 'Rating must be between 1 and 5.');
  const product = await Product.findById(req.params.productId);
  if (!product) throw httpError(404, 'Product not found.');
  const order = await Order.exists({ user: req.user.userId, 'items.product': product._id, orderStatus: 'delivered' });
  const review = await Review.create({ product: product._id, user: req.user.userId, rating: Number(rating), comment, verifiedPurchase: Boolean(order) });
  await refresh(product._id);
  res.status(201).json({ message: 'Review added.', review });
});

const remove = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw httpError(404, 'Review not found.');
  if (req.user.role !== 'admin' && String(review.user) !== String(req.user.userId)) throw httpError(403, 'Not allowed.');
  await review.deleteOne();
  await refresh(review.product);
  res.json({ message: 'Review deleted.' });
});

const helpful = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) throw httpError(404, 'Review not found.');
  const uid = String(req.user.userId);
  const i = review.helpfulVotes.map(String).indexOf(uid);
  if (i >= 0) review.helpfulVotes.splice(i, 1); else review.helpfulVotes.push(req.user.userId);
  await review.save();
  res.json({ helpfulCount: review.helpfulVotes.length });
});

module.exports = { list, create, remove, helpful };
