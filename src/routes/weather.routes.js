const express = require('express');
const weatherController = require('../controllers/weather.controller');
const { validateApiKey, checkPermission } = require('../middleware/apiKey.middleware');
const { weatherLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

/**
 * @swagger
 * /weather/current:
 *   get:
 *     tags: [Weather]
 *     summary: Get current weather
 *     parameters:
 *       - in: query
 *         name: lat
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: lon
 *         required: true
 *         schema:
 *           type: number
 *       - in: query
 *         name: units
 *         schema:
 *           type: string
 *           enum: [metric, imperial, standard]
 *     security:
 *       - ApiKeyAuth: []
 *     responses:
 *       200:
 *         description: Current weather data
 */
router.get(
  '/current',
  validateApiKey,
  checkPermission('weather.read'),
  weatherLimiter,
  weatherController.getCurrentWeather
);

router.get(
  '/city/:city',
  validateApiKey,
  checkPermission('weather.read'),
  weatherController.getWeatherByCity
);

router.get(
  '/ip',
  validateApiKey,
  checkPermission('weather.read'),
  weatherController.getCurrentLocation
);

router.post(
  '/multiple',
  validateApiKey,
  checkPermission('weather.read'),
  weatherController.getMultipleLocations
);

router.get(
  '/historical',
  validateApiKey,
  checkPermission('historical.read'),
  weatherController.getHistoricalWeather
);

module.exports = router;