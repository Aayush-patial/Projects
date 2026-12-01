const router = require('express').Router();
const controller = require('../controllers/recommendationController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/me', authMiddleware, controller.mine);

module.exports = router;
