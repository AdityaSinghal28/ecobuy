const app = require('./app');
const connectDB = require('./config/db');
const env = require('./config/env');

async function startServer() {
  try {
    await connectDB();
    console.log('[DB] Connected to MongoDB');
    app.listen(env.port, () => {
      console.log(`[Server] EcoBuy API listening on http://localhost:${env.port}`);
    });
  } catch (error) {
    console.error('[Startup Error]', error.message);
    process.exit(1);
  }
}

startServer();

