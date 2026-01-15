const weatherProviderService = require('../services/weatherProvider.service');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

exports.getCurrentWeather = async (req, res, next) => {
  try {
    const { lat, lon, units, city } = req.query;

    if (!lat || !lon) {
      if (!city) {
        throw new ApiError('Latitude and longitude or city name required', 400);
      }
      // Geocode city name (implement geocoding service)
      throw new ApiError('City geocoding not yet implemented. Please provide lat/lon', 400);
    }

    const latitude = parseFloat(lat);
    const longitude = parseFloat(lon);

    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      throw new ApiError('Invalid coordinates', 400);
    }

    const weatherData = await weatherProviderService.getCurrentWeather(
      latitude,
      longitude,
      { units: units || req.user?.preferences?.units || 'metric' }
    );

    res.json({
      status: 'success',
      data: weatherData
    });
  } catch (error) {
    next(error);
  }
};

exports.getWeatherByCity = async (req, res, next) => {
  try {
    const { city } = req.params;

    // Implement geocoding service to convert city to coordinates
    // For now, return error
    throw new ApiError('City lookup not yet implemented. Use coordinates endpoint.', 501);
  } catch (error) {
    next(error);
  }
};

exports.getCurrentLocation = async (req, res, next) => {
  try {
    // Get location from IP address
    const ip = req.ip;
    
    // Implement IP geolocation service
    throw new ApiError('IP geolocation not yet implemented', 501);
  } catch (error) {
    next(error);
  }
};

exports.getMultipleLocations = async (req, res, next) => {
  try {
    const { locations } = req.body;

    if (!Array.isArray(locations) || locations.length === 0) {
      throw new ApiError('Locations array required', 400);
    }

    if (locations.length > 10) {
      throw new ApiError('Maximum 10 locations per request', 400);
    }

    const weatherDataPromises = locations.map(loc =>
      weatherProviderService.getCurrentWeather(loc.lat, loc.lon, {
        units: req.user?.preferences?.units || 'metric'
      })
    );

    const weatherData = await Promise.all(weatherDataPromises);

    res.json({
      status: 'success',
      count: weatherData.length,
      data: weatherData
    });
  } catch (error) {
    next(error);
  }
};

exports.getHistoricalWeather = async (req, res, next) => {
  try {
    const { lat, lon, date } = req.query;

    if (!lat || !lon || !date) {
      throw new ApiError('Latitude, longitude, and date required', 400);
    }

    const targetDate = new Date(date);
    if (isNaN(targetDate.getTime())) {
      throw new ApiError('Invalid date format', 400);
    }

    const weatherData = await weatherProviderService.getHistoricalWeather(
      parseFloat(lat),
      parseFloat(lon),
      targetDate
    );

    res.json({
      status: 'success',
      data: weatherData
    });
  } catch (error) {
    next(error);
  }
};