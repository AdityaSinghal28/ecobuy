const Product = require('../models/Product');
const Review = require('../models/Review');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

const getProductReviews = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const product = await Product.findById(id).select('_id');
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const reviews = await Review.find({ product: id })
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .lean();

  return sendSuccess(res, { reviews }, 'Product reviews retrieved');
});

const createProductReview = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rating, comment } = req.body;

  const product = await Product.findById(id).select('_id status');
  if (!product || product.status !== 'approved') {
    throw new AppError('Product not found', 404);
  }

  let review = await Review.findOne({ product: id, user: req.user._id });
  const isUpdate = Boolean(review);

  if (review) {
    review.rating = rating;
    review.comment = comment;
    await review.save();
  } else {
    review = await Review.create({
      product: id,
      user: req.user._id,
      rating,
      comment,
    });
  }

  await Review.calcAverageRating(id);
  const populated = await Review.findById(review._id).populate('user', 'name');

  return sendSuccess(
    res,
    { review: populated },
    isUpdate ? 'Review updated successfully' : 'Review submitted successfully',
    isUpdate ? 200 : 201
  );
});

module.exports = {
  getProductReviews,
  createProductReview,
};

