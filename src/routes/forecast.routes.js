const express = require('express');
const forecastController = require('../controllers/forecast.controller');
const { validateApiKey, checkPermission } = require('../middleware/apiKey.middleware');

const router = express.Router();

router.get(
  '/hourly',
  validateApiKey,
  checkPermission('forecast.read'),
  forecastController.getHourlyForecast
);

router.get(
  '/daily',
  validateApiKey,
  checkPermission('forecast.read'),
  forecastController.getDailyForecast
);

module.exports = router;