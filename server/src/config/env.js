const path = require('path');
const dotenv = require('dotenv');

// Load server/.env first, fallback to monorepo root .env
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5001,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ecobuy',
  jwtSecret: process.env.JWT_SECRET || 'ecobuy_test_fallback_secret_key_32chars',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'ecobuy_token',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

