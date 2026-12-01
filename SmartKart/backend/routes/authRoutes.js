const express = require('express');
const { signup, login, getCurrentUser, updateProfile } = require('../controllers/authController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiters');

const router = express.Router();
router.post('/signup', authLimiter, signup);
router.post('/login', authLimiter, login);
router.get('/me', authMiddleware, getCurrentUser);
router.patch('/profile', authMiddleware, updateProfile);
module.exports = router;
