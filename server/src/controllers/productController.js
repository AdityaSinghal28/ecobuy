const mongoose = require('mongoose');
const Product = require('../models/Product');
const Review = require('../models/Review');
const Order = require('../models/Order');
const Wishlist = require('../models/Wishlist');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');
const { computeEcoScore } = require('../../utils/ecoScore');
const { CATEGORIES } = require('../utils/constants');

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const getProducts = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    search,
    q,
    category,
    minEcoScore,
    grade,
    minPrice,
    maxPrice,
    certifications,
    plasticFree,
    reusable,
    biodegradable,
    fairTrade,
    sort = 'ecoScore',
  } = req.query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const filter = { status: 'approved' };

  const searchTerm = (search || q || '').trim();
  if (searchTerm) {
    const rx = new RegExp(escapeRegex(searchTerm), 'i');
    filter.$or = [
      { title: rx },
      { description: rx },
      { brand: rx },
      { category: rx },
      { tags: rx },
    ];
  }

  if (category && category !== 'all') {
    filter.category = category;
  }

  if (minEcoScore !== undefined && minEcoScore !== '') {
    const minScore = Number(minEcoScore);
    if (Number.isFinite(minScore)) {
      filter.ecoScore = { $gte: minScore };
    }
  }

  if (grade) {
    const grades = String(grade)
      .split(',')
      .map((g) => g.trim().toUpperCase())
      .filter(Boolean);
    if (grades.length > 0) {
      filter.ecoGrade = { $in: grades };
    }
  }

  if ((minPrice !== undefined && minPrice !== '') || (maxPrice !== undefined && maxPrice !== '')) {
    filter.price = {};
    if (minPrice !== undefined && minPrice !== '' && Number.isFinite(Number(minPrice))) {
      filter.price.$gte = Number(minPrice);
    }
    if (maxPrice !== undefined && maxPrice !== '' && Number.isFinite(Number(maxPrice))) {
      filter.price.$lte = Number(maxPrice);
    }
    if (Object.keys(filter.price).length === 0) delete filter.price;
  }

  if (certifications) {
    const certList = String(certifications)
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    if (certList.length > 0) {
      filter['sustainability.certifications'] = { $in: certList };
    }
  }

  if (plasticFree === 'true' || plasticFree === true) {
    filter['sustainability.isPlasticFree'] = true;
  }
  if (reusable === 'true' || reusable === true) {
    filter['sustainability.isReusable'] = true;
  }
  if (biodegradable === 'true' || biodegradable === true) {
    filter['sustainability.isBiodegradable'] = true;
  }
  if (fairTrade === 'true' || fairTrade === true) {
    filter['sustainability.isFairTrade'] = true;
  }

  const sortMap = {
    ecoScore: { ecoScore: -1, ratingAvg: -1, createdAt: -1 },
    price: { price: 1, ecoScore: -1 },
    price_asc: { price: 1, ecoScore: -1 },
    price_desc: { price: -1, ecoScore: -1 },
    newest: { createdAt: -1 },
    rating: { ratingAvg: -1, ratingCount: -1, ecoScore: -1 },
  };
  const sortObj = sortMap[sort] || sortMap.ecoScore;

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate('seller', 'name shopName isApproved')
      .sort(sortObj)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return sendSuccess(
    res,
    {
      products,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.max(1, Math.ceil(total / limitNum)),
      },
    },
    'Products retrieved'
  );
});

const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const query = mongoose.Types.ObjectId.isValid(slug) ? { $or: [{ slug }, { _id: slug }] } : { slug };

  const product = await Product.findOne(query).populate('seller', 'name shopName isApproved');
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const isOwner = req.user && String(product.seller?._id || product.seller) === String(req.user._id);
  const isAdmin = req.user && req.user.role === 'admin';
  if (product.status !== 'approved' && !isOwner && !isAdmin) {
    throw new AppError('Product not found', 404);
  }

  const ecoDetails = computeEcoScore(
    product.sustainability?.toObject ? product.sustainability.toObject() : product.sustainability,
    product.category
  );

  // Find greener alternatives in same category
  let greenerAlternatives = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    status: 'approved',
    ecoScore: { $gt: product.ecoScore },
  })
    .sort({ ecoScore: -1 })
    .limit(4)
    .populate('seller', 'name shopName')
    .lean();

  if (greenerAlternatives.length === 0) {
    greenerAlternatives = await Product.find({
      _id: { $ne: product._id },
      category: product.category,
      status: 'approved',
    })
      .sort({ ecoScore: -1 })
      .limit(4)
      .populate('seller', 'name shopName')
      .lean();
  }

  return sendSuccess(
    res,
    {
      product,
      ecoBreakdown: ecoDetails.breakdown,
      greenerAlternatives,
    },
    'Product retrieved'
  );
});

const createProduct = asyncHandler(async (req, res) => {
  const payload = {
    ...req.body,
    seller: req.user._id,
    status: req.user.role === 'admin' ? 'approved' : 'pending',
  };

  if (!payload.images || payload.images.length === 0) {
    payload.images = ['/uploads/seed/product-1.svg'];
  }

  const product = await Product.create(payload);
  return sendSuccess(res, { product }, 'Product created successfully', 201);
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const isAdmin = req.user.role === 'admin';
  const isOwner = String(product.seller) === String(req.user._id);
  if (!isAdmin && !isOwner) {
    throw new AppError('You do not have permission to edit this product', 403);
  }

  const updatableFields = [
    'title',
    'description',
    'images',
    'price',
    'stock',
    'category',
    'tags',
    'brand',
    'sustainability',
  ];

  for (const field of updatableFields) {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  }

  await product.save();
  return sendSuccess(res, { product }, 'Product updated successfully');
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const isAdmin = req.user.role === 'admin';
  const isOwner = String(product.seller) === String(req.user._id);
  if (!isAdmin && !isOwner) {
    throw new AppError('You do not have permission to delete this product', 403);
  }

  await Promise.all([
    Product.deleteOne({ _id: product._id }),
    Review.deleteMany({ product: product._id }),
    Wishlist.updateMany({}, { $pull: { products: product._id } }),
  ]);

  return sendSuccess(res, null, 'Product deleted successfully');
});

const getPlatformImpact = asyncHandler(async (_req, res) => {
  const [productAgg, orderAgg, categoryCounts] = await Promise.all([
    Product.aggregate([
      { $match: { status: 'approved' } },
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          avgEcoScore: { $avg: '$ecoScore' },
          plasticFreeCount: {
            $sum: { $cond: ['$sustainability.isPlasticFree', 1, 0] },
          },
        },
      },
    ]),
    Order.aggregate([
      { $match: { status: { $ne: 'cancelled' } } },
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          totalCo2SavedKg: { $sum: '$co2SavedKg' },
          totalPlasticAvoidedG: { $sum: '$plasticAvoidedG' },
        },
      },
    ]),
    Product.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$category', count: { $sum: 1 }, avgEcoScore: { $avg: '$ecoScore' } } },
    ]),
  ]);

  const pStats = productAgg[0] || { totalProducts: 0, avgEcoScore: 0, plasticFreeCount: 0 };
  const oStats = orderAgg[0] || { totalOrders: 0, totalCo2SavedKg: 0, totalPlasticAvoidedG: 0 };

  return sendSuccess(
    res,
    {
      totalProducts: pStats.totalProducts,
      avgEcoScore: Math.round(pStats.avgEcoScore || 0),
      plasticFreeCount: pStats.plasticFreeCount,
      totalOrders: oStats.totalOrders,
      totalCo2SavedKg: Number((oStats.totalCo2SavedKg || 0).toFixed(1)),
      totalPlasticAvoidedKg: Number(((oStats.totalPlasticAvoidedG || 0) / 1000).toFixed(2)),
      categories: CATEGORIES.map((cat) => {
        const match = categoryCounts.find((c) => c._id === cat);
        return {
          name: cat,
          count: match?.count || 0,
          avgEcoScore: Math.round(match?.avgEcoScore || 0),
        };
      }),
    },
    'Platform impact stats retrieved'
  );
});

module.exports = {
  getProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  getPlatformImpact,
};

