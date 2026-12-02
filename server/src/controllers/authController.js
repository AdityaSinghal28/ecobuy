const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const User = require('../models/User');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

function setAuthCookie(res, token) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

const register = asyncHandler(async (req, res) => {
  const { name, email, password, role, shopName } = req.body;

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email already exists', 409);
  }

  if (role === 'seller' && (!shopName || !shopName.trim())) {
    throw new AppError('Shop name is required for seller registration', 400);
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash,
    role: role === 'seller' ? 'seller' : 'customer',
    shopName: role === 'seller' ? shopName.trim() : '',
    isApproved: role !== 'seller',
  });

  const token = signToken(user);
  setAuthCookie(res, token);

  return sendSuccess(
    res,
    { user: user.toJSON(), token },
    'Account registered successfully',
    201
  );
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  const valid = await user.comparePassword(password);
  if (!valid) {
    throw new AppError('Invalid email or password', 401);
  }

  const token = signToken(user);
  setAuthCookie(res, token);

  return sendSuccess(
    res,
    { user: user.toJSON(), token },
    'Logged in successfully'
  );
});

const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, { user: req.user.toJSON() }, 'Authenticated user profile');
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
  });
  return sendSuccess(res, null, 'Logged out successfully');
});

module.exports = {
  register,
  login,
  getMe,
  logout,
};

