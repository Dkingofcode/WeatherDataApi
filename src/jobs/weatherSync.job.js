const cron = require('cron');
const weatherProviderService = require('../services/weatherProvider.service');
const Location = require('../models/Location.model');
const logger = require('../utils/logger');

class WeatherSyncJob {
  constructor() {
    // Run every 15 minutes
    this.job = new cron.CronJob(
      '*/15 * * * *',
      this.sync.bind(this),
      null,
      false,
      'UTC'
    );
  }

  async sync() {
    try {
      logger.info('Starting weather sync job...');

      // Get popular locations to sync
      const locations = await Location.find({ isPopular: true }).limit(100);

      logger.info(`Syncing weather for ${locations.length} locations`);

      for (const location of locations) {
        try {
          await weatherProviderService.getCurrentWeather(
            location.coordinates[1],
            location.coordinates[0],
            { useCache: false }
          );
        } catch (error) {
          logger.error(`Failed to sync location ${location.city}:`, error.message);
        }
      }

      logger.info('Weather sync completed');
    } catch (error) {
      logger.error('Weather sync job error:', error);
    }
  }

  start() {
    this.job.start();
    logger.info('Weather sync job started');
  }

  stop() {
    this.job.stop();
    logger.info('Weather sync job stopped');
  }
}

module.exports = new WeatherSyncJob();