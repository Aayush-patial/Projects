const router = require('express').Router();
const controller = require('../controllers/analyticsController');
const { authMiddleware, adminMiddleware } = require('../middleware/authMiddleware');

router.get('/seller', authMiddleware, controller.seller);
router.get('/admin', authMiddleware, adminMiddleware, controller.admin);

module.exports = router;
