require('dotenv').config();
const app = require('./src/app');
const connectDB = require('./src/config/database');
const { connectRedis } = require('./src/config/redis');
const logger = require('./src/utils/logger');
const weatherSyncJob = require('./src/jobs/weatherSync.job');
const alertCheckJob = require('./src/jobs/alertCheck.job');

const PORT = process.env.PORT || 5000;

// Connect to Database
connectDB();

// Connect to Redis
connectRedis();

// Start scheduled jobs
weatherSyncJob.start();
alertCheckJob.start();

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! Shutting down...', err);
  process.exit(1);
});

const server = app.listen(PORT, () => {
  logger.info(`🌤️  Weather API running in ${process.env.NODE_ENV} mode on port ${PORT}`);
  logger.info(`📚 API Documentation: http://localhost:${PORT}/api-docs`);
  logger.info(`🔑 API Key required for most endpoints`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! Shutting down...', err);
  server.close(() => {
    process.exit(1);
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM RECEIVED. Shutting down gracefully');
  weatherSyncJob.stop();
  alertCheckJob.stop();
  server.close(() => {
    logger.info('Process terminated!');
  });
});

module.exports = server;