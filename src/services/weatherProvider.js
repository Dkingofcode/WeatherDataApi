const openWeatherService = require('./openWeather.service');
const cacheService = require('./cache.service');
const WeatherData = require('../models/WeatherData.model');
const logger = require('../utils/logger');

class WeatherProviderService {
  constructor() {
    this.providers = {
      openweathermap: openWeatherService
    };
    this.defaultProvider = 'openweathermap';
  }

  async getCurrentWeather(lat, lon, options = {}) {
    const { units = 'metric', useCache = true, provider = this.defaultProvider } = options;

    // Check cache first
    if (useCache) {
      const cacheKey = `weather:current:${lat}:${lon}:${units}`;
      const cached = await cacheService.get(cacheKey);
      if (cached) {
        logger.info('Weather data retrieved from cache');
        return { ...cached, cached: true };
      }
    }

    // Check database for recent data
    const recentData = await WeatherData.findNearest(lon, lat);
    if (recentData && recentData.timestamp > new Date(Date.now() - 10 * 60 * 1000)) {
      logger.info('Weather data retrieved from database');
      return { ...recentData.toObject(), cached: true };
    }

    // Fetch from provider
    const providerService = this.providers[provider];
    if (!providerService) {
      throw new Error(`Provider ${provider} not available`);
    }

    const weatherData = await providerService.getCurrentWeather(lat, lon, units);

    // Save to database
    const savedData = await WeatherData.create({
      ...weatherData,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes
    });

    // Cache the result
    if (useCache) {
      const cacheKey = `weather:current:${lat}:${lon}:${units}`;
      await cacheService.set(cacheKey, savedData, 600); // 10 minutes
    }

    logger.info(`Weather data fetched from ${provider}`);
    return { ...savedData.toObject(), cached: false };
  }

  async getForecast(lat, lon, options = {}) {
    const { units = 'metric', days = 5, provider = this.defaultProvider } = options;

    const cacheKey = `weather:forecast:${lat}:${lon}:${units}:${days}`;
    const cached = await cacheService.get(cacheKey);
    if (cached) {
      return { ...cached, cached: true };
    }

    const providerService = this.providers[provider];
    const forecastData = await providerService.getForecast(lat, lon, units);

    // Cache for 1 hour
    await cacheService.set(cacheKey, forecastData, 3600);

    return { ...forecastData, cached: false };
  }

  async getHistoricalWeather(lat, lon, date, options = {}) {
    const { units = 'metric' } = options;
    
    // Query database for historical data
    const historicalData = await WeatherData.findOne({
      'location.coordinates': {
        $near: {
          $geometry: {
            type: 'Point',
            coordinates: [lon, lat]
          },
          $maxDistance: 50000
        }
      },
      timestamp: {
        $gte: new Date(date.setHours(0, 0, 0, 0)),
        $lte: new Date(date.setHours(23, 59, 59, 999))
      }
    });

    if (historicalData) {
      return historicalData;
    }

    throw new Error('Historical data not available for this date');
  }
}

module.exports = new WeatherProviderService();
