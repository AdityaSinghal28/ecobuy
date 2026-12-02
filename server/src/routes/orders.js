const express = require('express');
const { z } = require('zod');
const orderController = require('../controllers/orderController');
const { requireAuth, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ORDER_STATUSES } = require('../utils/constants');

const router = express.Router();

const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().optional(),
        product: z.string().optional(),
        qty: z.coerce.number().int().min(1, 'Quantity must be at least 1'),
      }).refine((item) => Boolean(item.productId || item.product), {
        message: 'Each item must include productId',
      })
    )
    .min(1, 'Order must contain at least one item'),
  shippingAddress: z.object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    street: z.string().trim().min(3, 'Street address is required'),
    city: z.string().trim().min(2, 'City is required'),
    state: z.string().trim().min(1, 'State/Province is required'),
    postalCode: z.string().trim().min(2, 'Postal code is required'),
    country: z.string().trim().min(2, 'Country is required'),
  }),
});

const statusSchema = z.object({
  status: z.enum(ORDER_STATUSES),
});

router.use(requireAuth);

router.post('/', validate(createOrderSchema), orderController.createOrder);
router.get('/mine', orderController.getMyOrders);
router.get('/:id', orderController.getOrderById);
router.patch(
  '/:id/status',
  requireRole('seller', 'admin'),
  validate(statusSchema),
  orderController.updateOrderStatus
);

module.exports = router;

