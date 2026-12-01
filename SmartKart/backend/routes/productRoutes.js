const express = require('express');
const controller = require('../controllers/productController');
const { authMiddleware, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();
router.get('/', controller.listProducts);
router.get('/categories', controller.listCategories);
router.post('/upload-image', authMiddleware, authorize('seller','admin'), upload.single('image'), controller.uploadProductImage);
router.get('/:id', controller.getProduct);
router.post('/', authMiddleware, authorize('seller', 'admin'), controller.createProduct);
router.put('/:id', authMiddleware, authorize('seller', 'admin'), controller.updateProduct);
router.patch('/:id', authMiddleware, authorize('seller', 'admin'), controller.updateProduct);
router.delete('/:id', authMiddleware, authorize('seller', 'admin'), controller.deleteProduct);
module.exports = router;
