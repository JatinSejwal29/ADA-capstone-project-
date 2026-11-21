const mongoose = require('mongoose');
const logger = require('../utils/logger');

// Connects to MongoDB and logs connection lifecycle events.
const connectDB = async (uri) => {
  mongoose.connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
  mongoose.connection.on('error', (err) => logger.error(`MongoDB error: ${err.message}`));

  const conn = await mongoose.connect(uri);
  logger.info(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};

module.exports = connectDB;
