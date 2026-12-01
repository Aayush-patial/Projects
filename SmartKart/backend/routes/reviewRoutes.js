const router=require('express').Router(); const c=require('../controllers/reviewController'); const {authMiddleware}=require('../middleware/authMiddleware');
router.get('/product/:productId',c.list); router.post('/product/:productId',authMiddleware,c.create); router.patch('/:id/helpful',authMiddleware,c.helpful); router.delete('/:id',authMiddleware,c.remove); module.exports=router;
