const express = require('express');
const { z } = require('zod');
const adminController = require('../controllers/adminController');
const { requireAuth, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { ROLES } = require('../utils/constants');

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

const approveSchema = z.object({
  status: z.enum(['approved', 'rejected', 'pending']).optional().default('approved'),
});

const updateUserSchema = z.object({
  isApproved: z.boolean().optional(),
  role: z.enum(ROLES).optional(),
});

const overrideScoreSchema = z.object({
  ecoScore: z.coerce.number().min(0).max(100),
});

router.get('/stats', adminController.getAdminStats);
router.get('/users', adminController.getAllUsers);
router.get('/products', adminController.getAllProducts);
router.patch('/products/:id/approve', validate(approveSchema), adminController.approveProduct);
router.patch('/users/:id', validate(updateUserSchema), adminController.updateUserAdmin);
router.patch(
  '/products/:id/override-score',
  validate(overrideScoreSchema),
  adminController.overrideProductEcoScore
);

module.exports = router;

