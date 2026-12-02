const Product = require('../models/Product');
const Order = require('../models/Order');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

const getSellerProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id }).sort({ createdAt: -1 }).lean();
  return sendSuccess(res, { products }, 'Seller products retrieved');
});

const getSellerOrders = asyncHandler(async (req, res) => {
  const sellerId = String(req.user._id);
  const orders = await Order.find({ 'items.seller': req.user._id })
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .lean();

  const formatted = orders.map((order) => {
    const sellerItems = order.items.filter((i) => String(i.seller) === sellerId);
    const sellerTotal = sellerItems.reduce((sum, i) => sum + i.price * i.qty, 0);
    return {
      ...order,
      sellerItems,
      sellerTotal: Number(sellerTotal.toFixed(2)),
    };
  });

  return sendSuccess(res, { orders: formatted }, 'Seller orders retrieved');
});

const getSellerStats = asyncHandler(async (req, res) => {
  const sellerId = String(req.user._id);
  const [products, orders] = await Promise.all([
    Product.find({ seller: req.user._id }).lean(),
    Order.find({ 'items.seller': req.user._id }).sort({ createdAt: 1 }).lean(),
  ]);

  const approvedCount = products.filter((p) => p.status === 'approved').length;
  const pendingCount = products.filter((p) => p.status === 'pending').length;
  const avgEcoScore =
    products.length > 0
      ? Math.round(products.reduce((sum, p) => sum + (p.ecoScore || 0), 0) / products.length)
      : 0;

  let totalRevenue = 0;
  let unitsSold = 0;
  let totalCo2SavedKg = 0;
  const salesByDay = new Map();

  for (const order of orders) {
    if (order.status === 'cancelled') continue;
    const dayKey = new Date(order.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
    let orderRev = 0;
    for (const item of order.items) {
      if (String(item.seller) === sellerId) {
        const lineTotal = item.price * item.qty;
        totalRevenue += lineTotal;
        orderRev += lineTotal;
        unitsSold += item.qty;
        totalCo2SavedKg += item.co2SavedKg || 0;
      }
    }
    salesByDay.set(dayKey, Number(((salesByDay.get(dayKey) || 0) + orderRev).toFixed(2)));
  }

  const salesSeries = Array.from(salesByDay.entries()).map(([date, revenue]) => ({
    date,
    revenue,
  }));

  return sendSuccess(
    res,
    {
      totalProducts: products.length,
      approvedCount,
      pendingCount,
      avgEcoScore,
      totalOrders: orders.length,
      unitsSold,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      totalCo2SavedKg: Number(totalCo2SavedKg.toFixed(2)),
      salesSeries,
    },
    'Seller stats retrieved'
  );
});

module.exports = {
  getSellerProducts,
  getSellerOrders,
  getSellerStats,
};

