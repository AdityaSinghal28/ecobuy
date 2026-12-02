const express = require('express');
const { z } = require('zod');
const productController = require('../controllers/productController');
const reviewController = require('../controllers/reviewController');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const validate = require('../middleware/validate');
const { CATEGORIES } = require('../utils/constants');

const router = express.Router();

const sustainabilitySchema = z.object({
  materialScore: z.coerce.number().min(0).max(100),
  recycledContentPct: z.coerce.number().min(0).max(100).optional().default(0),
  packagingScore: z.coerce.number().min(0).max(100),
  carbonFootprintKg: z.coerce.number().min(0),
  durabilityYears: z.coerce.number().min(0).optional().default(1),
  isReusable: z.coerce.boolean().optional().default(false),
  isBiodegradable: z.coerce.boolean().optional().default(false),
  isFairTrade: z.coerce.boolean().optional().default(false),
  isPlasticFree: z.coerce.boolean().optional().default(false),
  certifications: z.array(z.string()).optional().default([]),
  originCountry: z.string().trim().optional().default(''),
});

const productCreateSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(3000),
  images: z.array(z.string()).optional().default([]),
  price: z.coerce.number().min(0, 'Price must be non-negative'),
  stock: z.coerce.number().int().min(0, 'Stock must be non-negative'),
  category: z.enum(CATEGORIES),
  tags: z.array(z.string()).optional().default([]),
  brand: z.string().trim().max(80).optional().default('EcoBuy Partner'),
  sustainability: sustainabilitySchema,
});

const productUpdateSchema = productCreateSchema.partial().extend({
  sustainability: sustainabilitySchema.partial().optional(),
});

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(3, 'Comment must be at least 3 characters').max(1000),
});

router.get('/', productController.getProducts);
router.get('/meta/impact', productController.getPlatformImpact);
router.get('/:slug', optionalAuth, productController.getProductBySlug);

router.post(
  '/',
  requireAuth,
  requireRole('seller', 'admin'),
  validate(productCreateSchema),
  productController.createProduct
);
router.put(
  '/:id',
  requireAuth,
  requireRole('seller', 'admin'),
  validate(productUpdateSchema),
  productController.updateProduct
);
router.delete(
  '/:id',
  requireAuth,
  requireRole('seller', 'admin'),
  productController.deleteProduct
);

router.get('/:id/reviews', reviewController.getProductReviews);
router.post(
  '/:id/reviews',
  requireAuth,
  validate(reviewSchema),
  reviewController.createProductReview
);

module.exports = router;

