const express = require('express');
const sellerController = require('../controllers/sellerController');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth, requireRole('seller', 'admin'));

router.get('/products', sellerController.getSellerProducts);
router.get('/orders', sellerController.getSellerOrders);
router.get('/stats', sellerController.getSellerStats);

module.exports = router;

