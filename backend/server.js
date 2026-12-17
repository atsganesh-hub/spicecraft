const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

const { connectDB } = require('./config/db');
const { seedInitialData } = require('./services/seedService');
const { UPLOADS_DIR } = require('./services/imageService');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const publicRoutes = require('./routes/publicRoutes');
const userRoutes = require('./routes/userRoutes');
const adminRoutes = require('./routes/adminRoutes');

const createApp = () => {
  const app = express();

  app.use(
    cors({
      origin: [process.env.CLIENT_URL || 'http://localhost:5173', 'http://127.0.0.1:5173'],
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use('/uploads', express.static(UPLOADS_DIR));

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'SpiceCraft API' });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/public', publicRoutes);
  app.use('/api/user', userRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};

const startServer = async () => {
  await connectDB();
  await seedInitialData();

  const app = createApp();
  const PORT = process.env.PORT || 5055;
  return new Promise((resolve) => {
    const server = app.listen(PORT, () => {
      console.log(`SpiceCraft backend running on http://localhost:${PORT}`);
      resolve(server);
    });
  });
};

if (require.main === module) {
  startServer().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = { createApp, startServer };
