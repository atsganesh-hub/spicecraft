const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { updateProfile } = require('../controllers/authController');
const {
  createOrder,
  getMyOrders,
  getMyOrderById,
  cancelMyOrder,
} = require('../controllers/orderController');
const { createReview } = require('../controllers/reviewController');

const router = express.Router();

router.use(protect, authorize('USER'));

router.put('/profile', updateProfile);
router.post('/orders', createOrder);
router.get('/orders', getMyOrders);
router.get('/orders/:id', getMyOrderById);
router.patch('/orders/:id/cancel', cancelMyOrder);
router.post('/reviews', createReview);

module.exports = router;
