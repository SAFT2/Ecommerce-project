const express = require('express');

const {
  placeOrder,
  getUserOrders,
  getAllOrders,
  updateOrderStatus,
  updatePaymentStatus,
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', placeOrder);
router.get('/myorders', getUserOrders);
router.get('/all', admin, getAllOrders);
router.put('/:id/status', admin, updateOrderStatus);
router.put('/:id/payment-status', admin, updatePaymentStatus);

module.exports = router;