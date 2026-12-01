const bcrypt = require('bcryptjs');
const User = require('../models/User');
const SellerProfile = require('../models/SellerProfile');
const { createToken, publicUser } = require('../utils/auth');
const httpError = require('../utils/httpError');
const asyncHandler = require('../utils/asyncHandler');

const signup = asyncHandler(async function signup(req, res) {
  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  const role = req.body.role === 'seller' ? 'seller' : 'customer';
  const storeName = req.body.storeName?.trim();

  if (!name || !email || !password) throw httpError(400, 'Name, email and password are required.');
  if (name.length < 2) throw httpError(400, 'Name must be at least 2 characters.');
  if (password.length < 6) throw httpError(400, 'Password must be at least 6 characters.');
  if (role === 'seller' && !storeName) throw httpError(400, 'Store name is required for a seller account.');
  if (await User.exists({ email })) throw httpError(409, 'An account with this email already exists.');

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
    role
  });

  if (role === 'seller') {
    await SellerProfile.create({
      user: user._id,
      storeName,
      description: req.body.description?.trim() || '',
      status: 'pending'
    });
  }

  res.status(201).json({
    message: role === 'seller'
      ? 'Seller account created. Waiting for admin approval.'
      : 'Account created successfully.',
    token: createToken(user),
    user: publicUser(user)
  });
});

const login = asyncHandler(async function login(req, res) {
  const email = req.body.email?.trim().toLowerCase();
  const password = req.body.password;
  if (!email || !password) throw httpError(400, 'Email and password are required.');
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await bcrypt.compare(password, user.password))) throw httpError(401, 'Invalid email or password.');
  if (user.isActive === false) throw httpError(403, 'Your account has been deactivated. Please contact an administrator.');
  res.json({ message: 'Login successful.', token: createToken(user), user: publicUser(user) });
});

const getCurrentUser = asyncHandler(async function getCurrentUser(req, res) {
  const user = await User.findById(req.user.userId);
  if (!user) throw httpError(404, 'User not found.');
  res.json({ user: publicUser(user) });
});

const updateProfile = asyncHandler(async function updateProfile(req, res) {
  const user = await User.findById(req.user.userId).select('+password');
  if (!user) throw httpError(404, 'User not found.');

  const name = req.body.name?.trim();
  const email = req.body.email?.trim().toLowerCase();
  const currentPassword = req.body.currentPassword;
  const newPassword = req.body.newPassword;

  if (name !== undefined) {
    if (name.length < 2 || name.length > 60) throw httpError(400, 'Name must be between 2 and 60 characters.');
    user.name = name;
  }

  if (email !== undefined && email !== user.email) {
    if (!/^\S+@\S+\.\S+$/.test(email)) throw httpError(400, 'Please enter a valid email.');
    if (await User.exists({ email, _id: { $ne: user._id } })) throw httpError(409, 'That email is already in use.');
    user.email = email;
  }

  if (newPassword) {
    if (!currentPassword) throw httpError(400, 'Current password is required to set a new password.');
    if (!(await bcrypt.compare(currentPassword, user.password))) throw httpError(401, 'Current password is incorrect.');
    if (newPassword.length < 6) throw httpError(400, 'New password must be at least 6 characters.');
    user.password = await bcrypt.hash(newPassword, 12);
  }

  await user.save();
  res.json({ message: 'Profile updated successfully.', token: createToken(user), user: publicUser(user) });
});

module.exports = { signup, login, getCurrentUser, updateProfile };
