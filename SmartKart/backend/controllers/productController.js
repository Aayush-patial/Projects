const mongoose = require('mongoose');
const Product = require('../models/Product');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

function validateId(id) { if (!mongoose.isValidObjectId(id)) throw httpError(400, 'Invalid product ID.'); }

const ALLOWED_FIELDS = ['name', 'price', 'emoji', 'image', 'category', 'description', 'stock', 'featured', 'brand', 'specifications', 'isActive'];
function pickAllowedFields(body = {}) {
  const result = {};
  for (const field of ALLOWED_FIELDS) if (body[field] !== undefined) result[field] = body[field];
  return result;
}

const listProducts = asyncHandler(async (req, res) => {
  const { search = '', category = '', featured, limit = 50, page = 1 } = req.query;
  const filter = {};
  const isSearching = Boolean(search.trim());
  if (isSearching) filter.$text = { $search: search.trim() };
  if (category.trim()) filter.category = category.trim();
  if (featured === 'true') filter.featured = true;

  const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 100);
  const safePage = Math.max(Number(page) || 1, 1);
  const skip = (safePage - 1) * safeLimit;

  // MongoDB requires that when a $text query is used, any sort must
  // start with the text score (or be absent). Mixing $text with an
  // unrelated sort like { featured: -1, createdAt: -1 } throws
  // "$text is only allowed in the first field of an $or/$and" style
  // errors depending on driver/version. When searching, sort by
  // relevance (with featured as a tiebreaker); otherwise keep the
  // original browse-order sort.
  const query = Product.find(filter);
  if (isSearching) {
    query.select({ score: { $meta: 'textScore' } }).sort({ score: { $meta: 'textScore' }, featured: -1 });
  } else {
    query.sort({ featured: -1, createdAt: -1 });
  }

  const [products, total] = await Promise.all([
    query.skip(skip).limit(safeLimit).lean(),
    Product.countDocuments(filter),
  ]);

  res.json({
    products,
    pagination: { page: safePage, limit: safeLimit, total, totalPages: Math.max(Math.ceil(total / safeLimit), 1) },
  });
});

const listCategories = asyncHandler(async (_req, res) => {
  res.json((await Product.distinct('category')).filter(Boolean).sort());
});

const getProduct = asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const product = await Product.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true }).populate('seller', 'name').lean();
  if (!product) throw httpError(404, 'Product not found.');
  res.json(product);
});

const uploadProductImage = asyncHandler(async (req, res) => {
  if (!req.file) throw httpError(400, 'Please select an image.');
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  res.status(201).json({ image: `${baseUrl}/uploads/${req.file.filename}` });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await Product.create({ ...pickAllowedFields(req.body), seller: req.user.userId });
  res.status(201).json({ message: 'Product added successfully.', product });
});

const updateProduct = asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const existing = await Product.findById(req.params.id);
  if (!existing) throw httpError(404, 'Product not found.');
  if (req.user.role !== 'admin' && String(existing.seller) !== String(req.user.userId)) throw httpError(403, 'Not allowed to modify this product.');
  const product = await Product.findByIdAndUpdate(req.params.id, pickAllowedFields(req.body), { new: true, runValidators: true });
  if (!product) throw httpError(404, 'Product not found.');
  res.json({ message: 'Product updated successfully.', product });
});

const deleteProduct = asyncHandler(async (req, res) => {
  validateId(req.params.id);
  const existing = await Product.findById(req.params.id);
  if (!existing) throw httpError(404, 'Product not found.');
  if (req.user.role !== 'admin' && String(existing.seller) !== String(req.user.userId)) throw httpError(403, 'Not allowed to delete this product.');
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) throw httpError(404, 'Product not found.');
  res.json({ message: 'Product deleted successfully.' });
});

module.exports = { listProducts, listCategories, getProduct, uploadProductImage, createProduct, updateProduct, deleteProduct };
