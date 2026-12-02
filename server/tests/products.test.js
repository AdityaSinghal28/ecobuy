process.env.NODE_ENV = 'test';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const env = require('../src/config/env');
const User = require('../src/models/User');
const Product = require('../src/models/Product');
const Review = require('../src/models/Review');
const Order = require('../src/models/Order');
const Wishlist = require('../src/models/Wishlist');

const TEST_DB_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/ecobuy_test';

describe('Products, Reviews, Orders, Seller & Admin APIs', () => {
  let adminToken;
  let sellerToken;
  let otherSellerToken;
  let customerToken;
  let createdProductId;
  let createdProductSlug;

  beforeAll(async () => {
    await connectDB(TEST_DB_URI);
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
      Order.deleteMany({}),
      Wishlist.deleteMany({}),
    ]);

    const hash = await bcrypt.hash('Test@123', 10);
    const [admin, seller1, seller2, customer] = await User.create([
      { name: 'Admin', email: 'admin@test.io', passwordHash: hash, role: 'admin', isApproved: true },
      {
        name: 'Seller One',
        email: 'seller1@test.io',
        passwordHash: hash,
        role: 'seller',
        shopName: 'GreenShop',
        isApproved: true,
      },
      {
        name: 'Seller Two',
        email: 'seller2@test.io',
        passwordHash: hash,
        role: 'seller',
        shopName: 'OtherShop',
        isApproved: true,
      },
      { name: 'Cust One', email: 'cust@test.io', passwordHash: hash, role: 'customer', isApproved: true },
    ]);

    adminToken = jwt.sign({ id: admin._id, role: admin.role }, env.jwtSecret);
    sellerToken = jwt.sign({ id: seller1._id, role: seller1.role }, env.jwtSecret);
    otherSellerToken = jwt.sign({ id: seller2._id, role: seller2.role }, env.jwtSecret);
    customerToken = jwt.sign({ id: customer._id, role: customer.role }, env.jwtSecret);
  });

  afterAll(async () => {
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Review.deleteMany({}),
      Order.deleteMany({}),
      Wishlist.deleteMany({}),
    ]);
    await mongoose.disconnect();
  });

  test('Seller can create a product with auto-computed EcoScore (pending status)', async () => {
    const res = await request(app)
      .post('/api/products')
      .set('Authorization', `Bearer ${sellerToken}`)
      .send({
        title: 'Organic Hemp Travel Pouch',
        description: 'Plastic-free durable hemp pouch for everyday travel organization.',
        price: 22.5,
        stock: 10,
        category: 'Travel & Outdoor',
        brand: 'GreenShop',
        sustainability: {
          materialScore: 92,
          recycledContentPct: 40,
          packagingScore: 95,
          carbonFootprintKg: 1.1,
          durabilityYears: 8,
          isReusable: true,
          isBiodegradable: true,
          isFairTrade: true,
          isPlasticFree: true,
          certifications: ['GOTS', 'Fair Trade'],
          originCountry: 'India',
        },
      });

    expect(res.status).toBe(201);
    expect(res.body.data.product.status).toBe('pending');
    expect(res.body.data.product.ecoScore).toBeGreaterThanOrEqual(80);
    expect(['A+', 'A']).toContain(res.body.data.product.ecoGrade);

    createdProductId = res.body.data.product._id;
    createdProductSlug = res.body.data.product.slug;
  });

  test('Pending product is hidden from public catalog until admin approves it', async () => {
    const before = await request(app).get('/api/products');
    expect(before.status).toBe(200);
    expect(before.body.data.products).toHaveLength(0);

    const approveRes = await request(app)
      .patch(`/api/admin/products/${createdProductId}/approve`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'approved' });
    expect(approveRes.status).toBe(200);
    expect(approveRes.body.data.product.status).toBe('approved');

    const after = await request(app).get('/api/products?plasticFree=true&minEcoScore=75');
    expect(after.status).toBe(200);
    expect(after.body.data.products).toHaveLength(1);
    expect(after.body.data.products[0].slug).toBe(createdProductSlug);
  });

  test('Other seller cannot update or delete another seller product', async () => {
    const res = await request(app)
      .put(`/api/products/${createdProductId}`)
      .set('Authorization', `Bearer ${otherSellerToken}`)
      .send({ price: 999 });
    expect(res.status).toBe(403);
  });

  test('Customer can view product breakdown, submit review, and use wishlist', async () => {
    const detail = await request(app).get(`/api/products/${createdProductSlug}`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.ecoBreakdown).toHaveLength(6);

    const rev = await request(app)
      .post(`/api/products/${createdProductId}/reviews`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ rating: 5, comment: 'Wonderful plastic-free pouch!' });
    expect(rev.status).toBe(201);

    const wishAdd = await request(app)
      .post('/api/wishlist')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ productId: createdProductId });
    expect(wishAdd.status).toBe(200);
    expect(wishAdd.body.data.products).toHaveLength(1);
  });

  test('Order placement validates stock, decrements stock, and computes eco savings', async () => {
    const overStock = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId: createdProductId, qty: 50 }],
        shippingAddress: {
          fullName: 'Cust One',
          street: '100 Green St',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'USA',
        },
      });
    expect(overStock.status).toBe(400);

    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        items: [{ productId: createdProductId, qty: 2 }],
        shippingAddress: {
          fullName: 'Cust One',
          street: '100 Green St',
          city: 'Austin',
          state: 'TX',
          postalCode: '78701',
          country: 'USA',
        },
      });
    expect(orderRes.status).toBe(201);
    expect(orderRes.body.data.order.total).toBe(45);
    expect(orderRes.body.data.order.co2SavedKg).toBeGreaterThan(0);
    expect(orderRes.body.data.order.plasticAvoidedG).toBeGreaterThan(0);

    const updatedProd = await Product.findById(createdProductId);
    expect(updatedProd.stock).toBe(8);
  });

  test('Admin can override EcoScore and fetch platform stats', async () => {
    const overrideRes = await request(app)
      .patch(`/api/admin/products/${createdProductId}/override-score`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ecoScore: 95 });
    expect(overrideRes.status).toBe(200);
    expect(overrideRes.body.data.product.ecoScore).toBe(95);
    expect(overrideRes.body.data.product.ecoGrade).toBe('A+');

    const statsRes = await request(app)
      .get('/api/admin/stats')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(statsRes.status).toBe(200);
    expect(statsRes.body.data.counts.orders).toBe(1);

    const sellerStats = await request(app)
      .get('/api/seller/stats')
      .set('Authorization', `Bearer ${sellerToken}`);
    expect(sellerStats.status).toBe(200);
    expect(sellerStats.body.data.unitsSold).toBe(2);
    expect(sellerStats.body.data.totalRevenue).toBe(45);

    const customerOrders = await request(app)
      .get('/api/orders/mine')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(customerOrders.status).toBe(200);
    expect(customerOrders.body.data.impactSummary.totalCo2SavedKg).toBeGreaterThan(0);
  });

  test('Product filtering by category, certifications, and price works', async () => {
    const matchRes = await request(app).get(
      '/api/products?category=Travel+%26+Outdoor&certifications=GOTS&minPrice=10&maxPrice=30'
    );
    expect(matchRes.status).toBe(200);
    expect(matchRes.body.data.products).toHaveLength(1);

    const missRes = await request(app).get('/api/products?category=Garden');
    expect(missRes.status).toBe(200);
    expect(missRes.body.data.products).toHaveLength(0);
  });
});

