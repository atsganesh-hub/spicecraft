const mongoose = require('mongoose');

let memoryServer = null;

const connectDB = async () => {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/spicecraft_db';

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    if (process.env.ALLOW_MEMORY_DB_FALLBACK === 'true') {
      console.warn('Local MongoDB not reachable; starting embedded MongoMemoryServer for dev/test...');
      const path = require('path');
      const { MongoMemoryServer } = require('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create({
        binary: {
          downloadDir: path.resolve(__dirname, '..', '.mongodb-binaries'),
        },
      });
      const memUri = memoryServer.getUri();
      const conn = await mongoose.connect(memUri);
      console.log(`Embedded MongoDB connected: ${conn.connection.host}`);
      return conn;
    }
    console.error('MongoDB connection failed:', err.message);
    throw err;
  }
};

const disconnectDB = async () => {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
};

module.exports = { connectDB, disconnectDB };
