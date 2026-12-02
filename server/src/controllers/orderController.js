const Order = require('../models/Order');
const Product = require('../models/Product');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');
const { CATEGORY_BASELINES, DEFAULT_BASELINE } = require('../utils/constants');

function calculateItemImpact(product, qty) {
  const baseline = CATEGORY_BASELINES[product.category] || DEFAULT_BASELINE;
  const footprint = Number(product.sustainability?.carbonFootprintKg ?? baseline.conventionalCarbonKg);
  const unitCo2Saved = Math.max(0, baseline.conventionalCarbonKg - footprint);

  const recycledPct = Number(product.sustainability?.recycledContentPct ?? 0);
  const isPlasticFree = Boolean(product.sustainability?.isPlasticFree);
  const unitPlasticAvoided = isPlasticFree
    ? baseline.conventionalPlasticG
    : Math.round(baseline.conventionalPlasticG * (recycledPct / 100));

  return {
    co2SavedKg: Number((unitCo2Saved * qty).toFixed(2)),
    plasticAvoidedG: Math.round(unitPlasticAvoided * qty),
  };
}

const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress } = req.body;

  // Consolidate duplicate product IDs in cart
  const qtyByProduct = new Map();
  for (const entry of items) {
    const prodId = String(entry.productId || entry.product);
    const qty = Number(entry.qty);
    qtyByProduct.set(prodId, (qtyByProduct.get(prodId) || 0) + qty);
  }

  const productIds = Array.from(qtyByProduct.keys());
  const products = await Product.find({ _id: { $in: productIds }, status: 'approved' });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  for (const prodId of productIds) {
    const product = productMap.get(prodId);
    const qty = qtyByProduct.get(prodId);
    if (!product) {
      throw new AppError(`Product ${prodId} is unavailable or not approved`, 404);
    }
    if (product.stock < qty) {
      throw new AppError(`Insufficient stock for "${product.title}" (available: ${product.stock})`, 400);
    }
  }

  // Atomically decrement stock with rollback safety
  const decremented = [];
  try {
    for (const prodId of productIds) {
      const qty = qtyByProduct.get(prodId);
      const updated = await Product.findOneAndUpdate(
        { _id: prodId, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!updated) {
        const prod = productMap.get(prodId);
        throw new AppError(`Insufficient stock for "${prod.title}"`, 400);
      }
      decremented.push({ prodId, qty });
    }
  } catch (err) {
    for (const item of decremented) {
      await Product.findByIdAndUpdate(item.prodId, { $inc: { stock: item.qty } });
    }
    throw err;
  }

  let total = 0;
  let totalCo2Saved = 0;
  let totalPlasticAvoided = 0;

  const orderItems = productIds.map((prodId) => {
    const product = productMap.get(prodId);
    const qty = qtyByProduct.get(prodId);
    const impact = calculateItemImpact(product, qty);
    total += product.price * qty;
    totalCo2Saved += impact.co2SavedKg;
    totalPlasticAvoided += impact.plasticAvoidedG;

    return {
      product: product._id,
      seller: product.seller,
      title: product.title,
      price: product.price,
      qty,
      ecoScore: product.ecoScore,
      co2SavedKg: impact.co2SavedKg,
      plasticAvoidedG: impact.plasticAvoidedG,
    };
  });

  const order = await Order.create({
    user: req.user._id,
    items: orderItems,
    total: Number(total.toFixed(2)),
    shippingAddress,
    status: 'placed',
    co2SavedKg: Number(totalCo2Saved.toFixed(2)),
    plasticAvoidedG: Math.round(totalPlasticAvoided),
  });

  return sendSuccess(res, { order }, 'Order placed successfully', 201);
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();

  const activeOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalCo2SavedKg = activeOrders.reduce((acc, o) => acc + (o.co2SavedKg || 0), 0);
  const totalPlasticAvoidedG = activeOrders.reduce((acc, o) => acc + (o.plasticAvoidedG || 0), 0);

  let weightedScoreSum = 0;
  let totalQty = 0;
  for (const o of activeOrders) {
    for (const item of o.items || []) {
      weightedScoreSum += (item.ecoScore || 0) * (item.qty || 1);
      totalQty += item.qty || 1;
    }
  }

  const impactHistory = activeOrders
    .slice()
    .reverse()
    .map((o, idx) => ({
      label: `Order #${idx + 1}`,
      date: new Date(o.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      co2SavedKg: Number((o.co2SavedKg || 0).toFixed(2)),
      plasticAvoidedKg: Number(((o.plasticAvoidedG || 0) / 1000).toFixed(2)),
    }));

  return sendSuccess(
    res,
    {
      orders,
      impactSummary: {
        totalOrders: orders.length,
        totalCo2SavedKg: Number(totalCo2SavedKg.toFixed(2)),
        totalPlasticAvoidedG: Math.round(totalPlasticAvoidedG),
        avgEcoScore: totalQty > 0 ? Math.round(weightedScoreSum / totalQty) : 0,
        impactHistory,
      },
    },
    'Orders retrieved'
  );
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  const isOwner = String(order.user?._id || order.user) === String(req.user._id);
  const isAdmin = req.user.role === 'admin';
  const isSellerInOrder =
    req.user.role === 'seller' &&
    order.items.some((item) => String(item.seller) === String(req.user._id));

  if (!isOwner && !isAdmin && !isSellerInOrder) {
    throw new AppError('You do not have permission to view this order', 403);
  }

  return sendSuccess(res, { order }, 'Order retrieved');
});

const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found', 404);
  }

  const isAdmin = req.user.role === 'admin';
  const isSellerInOrder =
    req.user.role === 'seller' &&
    order.items.some((item) => String(item.seller) === String(req.user._id));

  if (!isAdmin && !isSellerInOrder) {
    throw new AppError('You do not have permission to update this order status', 403);
  }

  const prevStatus = order.status;
  if (prevStatus !== 'cancelled' && status === 'cancelled') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.qty } });
    }
  }

  order.status = status;
  await order.save();

  return sendSuccess(res, { order }, 'Order status updated');
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
};

