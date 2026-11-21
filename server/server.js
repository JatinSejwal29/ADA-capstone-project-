const http = require('http');
const mongoose = require('mongoose');
const { port, mongoUri, nodeEnv } = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const logger = require('./utils/logger');
const socketServer = require('./sockets');
const eventListeners = require('./events/listeners');

// HTTP server is created explicitly so Socket.IO can attach to it later.
const server = http.createServer(app);
socketServer.init(server);
eventListeners.register();

const start = async () => {
  try {
    await connectDB(mongoUri);
    server.listen(port, () => logger.info(`Server running in ${nodeEnv} mode on port ${port}`));
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
};

const shutdown = (signal) => {
  logger.info(`${signal} received, shutting down`);
  server.close(async () => {
    await mongoose.connection.close();
    process.exit(0);
  });
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

start();
