const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');
const User = require('../src/models/User');

const TEST_DB_URI = process.env.TEST_MONGO_URI || 'mongodb://127.0.0.1:27017/ecobuy_test';

describe('Auth API (/api/auth)', () => {
  beforeAll(async () => {
    process.env.NODE_ENV = 'test';
    await connectDB(TEST_DB_URI);
    await User.deleteMany({});
  });

  afterAll(async () => {
    await User.deleteMany({});
    await mongoose.disconnect();
  });

  const customerPayload = {
    name: 'Test Customer',
    email: 'auth_customer@ecobuy.test',
    password: 'Password@123',
    role: 'customer',
  };

  let token = '';

  test('POST /api/auth/register creates customer and never returns passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send(customerPayload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe(customerPayload.email);
    expect(res.body.data.user.role).toBe('customer');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.headers['set-cookie']).toBeDefined();
    token = res.body.data.token;
  });

  test('POST /api/auth/register rejects admin role escalation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Fake Admin',
      email: 'fakeadmin@ecobuy.test',
      password: 'Password@123',
      role: 'admin',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/register requires shopName for seller', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Seller No Shop',
      email: 'nosho@ecobuy.test',
      password: 'Password@123',
      role: 'seller',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/register prevents duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send(customerPayload);
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  test('POST /api/auth/login authenticates valid credentials', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: customerPayload.email,
      password: customerPayload.password,
    });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.token).toBeTruthy();
  });

  test('POST /api/auth/login rejects wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: customerPayload.email,
      password: 'WrongPassword',
    });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  test('GET /api/auth/me returns user profile with Bearer token', async () => {
    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(customerPayload.email);
    expect(res.body.data.user.passwordHash).toBeUndefined();
  });

  test('GET /api/auth/me rejects unauthenticated request', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });

  test('POST /api/auth/logout clears cookie', async () => {
    const res = await request(app).post('/api/auth/logout');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });
});

