const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');
const { gradeFromScore } = require('../../utils/ecoScore');

const getAdminStats = asyncHandler(async (_req, res) => {
  const [users, products, orders] = await Promise.all([
    User.find({}).sort({ createdAt: -1 }).lean(),
    Product.find({}).populate('seller', 'name shopName email').sort({ createdAt: -1 }).lean(),
    Order.find({}).populate('user', 'name email').sort({ createdAt: -1 }).lean(),
  ]);

  const activeOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = activeOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  const totalCo2SavedKg = activeOrders.reduce((sum, o) => sum + (o.co2SavedKg || 0), 0);
  const totalPlasticAvoidedG = activeOrders.reduce((sum, o) => sum + (o.plasticAvoidedG || 0), 0);

  const pendingProducts = products.filter((p) => p.status === 'pending');
  const pendingSellers = users.filter((u) => u.role === 'seller' && !u.isApproved);

  const gradeDistribution = ['A+', 'A', 'B', 'C', 'D'].map((grade) => ({
    grade,
    count: products.filter((p) => p.ecoGrade === grade).length,
  }));

  return sendSuccess(
    res,
    {
      counts: {
        users: users.length,
        customers: users.filter((u) => u.role === 'customer').length,
        sellers: users.filter((u) => u.role === 'seller').length,
        pendingSellers: pendingSellers.length,
        products: products.length,
        approvedProducts: products.filter((p) => p.status === 'approved').length,
        pendingProducts: pendingProducts.length,
        orders: orders.length,
      },
      impact: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalCo2SavedKg: Number(totalCo2SavedKg.toFixed(2)),
        totalPlasticAvoidedKg: Number((totalPlasticAvoidedG / 1000).toFixed(2)),
      },
      gradeDistribution,
      pendingProducts,
      pendingSellers,
    },
    'Admin platform stats retrieved'
  );
});

const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await User.find({}).sort({ createdAt: -1 });
  return sendSuccess(res, { users }, 'Users retrieved');
});

const getAllProducts = asyncHandler(async (_req, res) => {
  const products = await Product.find({})
    .populate('seller', 'name email shopName isApproved')
    .sort({ createdAt: -1 })
    .lean();
  return sendSuccess(res, { products }, 'All products retrieved');
});

const approveProduct = asyncHandler(async (req, res) => {
  const { status = 'approved' } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  product.status = status;
  product._skipEcoRecompute = true;
  await product.save();

  return sendSuccess(res, { product }, `Product ${status}`);
});

const updateUserAdmin = asyncHandler(async (req, res) => {
  const { isApproved, role } = req.body;
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  if (String(user._id) === String(req.user._id) && role && role !== 'admin') {
    throw new AppError('You cannot remove your own admin role', 400);
  }

  if (typeof isApproved === 'boolean') {
    user.isApproved = isApproved;
  }
  if (role) {
    user.role = role;
  }

  await user.save();
  return sendSuccess(res, { user: user.toJSON() }, 'User updated successfully');
});

const overrideProductEcoScore = asyncHandler(async (req, res) => {
  const { ecoScore } = req.body;
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found', 404);
  }

  const clamped = Math.min(100, Math.max(0, Math.round(Number(ecoScore))));
  product.ecoScore = clamped;
  product.ecoGrade = gradeFromScore(clamped);
  product.ecoScoreOverridden = true;
  product._skipEcoRecompute = true;
  await product.save();

  return sendSuccess(res, { product }, 'EcoScore overridden successfully');
});

module.exports = {
  getAdminStats,
  getAllUsers,
  getAllProducts,
  approveProduct,
  updateUserAdmin,
  overrideProductEcoScore,
};

