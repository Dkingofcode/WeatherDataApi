const cron = require('cron');
const Alert = require('../models/Alert.model');
const logger = require('../utils/logger');

class AlertCheckJob {
  constructor() {
    // Run every 5 minutes
    this.job = new cron.CronJob(
      '*/5 * * * *',
      this.checkAlerts.bind(this),
      null,
      false,
      'UTC'
    );
  }

  async checkAlerts() {
    try {
      logger.info('Checking weather alerts...');

      // Deactivate expired alerts
      const result = await Alert.updateMany(
        {
          isActive: true,
          endTime: { $lt: new Date() }
        },
        {
          $set: { isActive: false }
        }
      );

      if (result.modifiedCount > 0) {
        logger.info(`Deactivated ${result.modifiedCount} expired alerts`);
      }

      logger.info('Alert check completed');
    } catch (error) {
      logger.error('Alert check job error:', error);
    }
  }

  start() {
    this.job.start();
    logger.info('Alert check job started');
  }

  stop() {
    this.job.stop();
    logger.info('Alert check job stopped');
  }
}

module.exports = new AlertCheckJob();