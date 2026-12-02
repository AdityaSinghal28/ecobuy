const Wishlist = require('../models/Wishlist');
const Product = require('../models/Product');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

async function getPopulatedWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId }).populate({
    path: 'products',
    match: { status: 'approved' },
    populate: { path: 'seller', select: 'name shopName' },
  });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }
  return wishlist;
}

const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await getPopulatedWishlist(req.user._id);
  return sendSuccess(res, { products: wishlist.products }, 'Wishlist retrieved');
});

const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  const product = await Product.findById(productId).select('_id status');
  if (!product || product.status !== 'approved') {
    throw new AppError('Product not found', 404);
  }

  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $addToSet: { products: product._id } },
    { upsert: true, new: true }
  );

  const wishlist = await getPopulatedWishlist(req.user._id);
  return sendSuccess(res, { products: wishlist.products }, 'Added to wishlist');
});

const removeFromWishlist = asyncHandler(async (req, res) => {
  const productId = req.params.productId || req.body?.productId || req.query?.productId;
  if (!productId) {
    throw new AppError('productId is required', 400);
  }

  await Wishlist.findOneAndUpdate(
    { user: req.user._id },
    { $pull: { products: productId } },
    { new: true }
  );

  const wishlist = await getPopulatedWishlist(req.user._id);
  return sendSuccess(res, { products: wishlist.products }, 'Removed from wishlist');
});

module.exports = {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
};

