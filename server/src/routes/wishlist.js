const express = require('express');
const { z } = require('zod');
const wishlistController = require('../controllers/wishlistController');
const { requireAuth } = require('../middleware/auth');
const validate = require('../middleware/validate');

const router = express.Router();

const wishlistSchema = z.object({
  productId: z.string().min(1, 'productId is required'),
});

router.use(requireAuth);

router.get('/', wishlistController.getWishlist);
router.post('/', validate(wishlistSchema), wishlistController.addToWishlist);
router.delete('/', wishlistController.removeFromWishlist);
router.delete('/:productId', wishlistController.removeFromWishlist);

module.exports = router;

