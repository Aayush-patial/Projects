const router = require('express').Router();
const controller = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, controller.mine);
router.patch('/:id/read', authMiddleware, controller.read);

module.exports = router;
