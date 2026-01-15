const weatherProviderService = require('../services/weatherProvider.service');
const Forecast = require('../models/Forecast.model');
const ApiError = require('../utils/ApiError');

exports.getHourlyForecast = async (req, res, next) => {
  try {
    const { lat, lon, hours = 24 } = req.query;

    if (!lat || !lon) {
      throw new ApiError('Latitude and longitude required', 400);
    }

    const forecastData = await weatherProviderService.getForecast(
      parseFloat(lat),
      parseFloat(lon),
      { units: req.user?.preferences?.units || 'metric' }
    );

    // Filter to requested hours
    const hourlyForecast = forecastData.forecasts.slice(0, Math.min(hours, 48));

    res.json({
      status: 'success',
      data: {
        ...forecastData,
        forecasts: hourlyForecast
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.getDailyForecast = async (req, res, next) => {
  try {
    const { lat, lon, days = 7 } = req.query;

    if (!lat || !lon) {
      throw new ApiError('Latitude and longitude required', 400);
    }

    const forecastData = await weatherProviderService.getForecast(
      parseFloat(lat),
      parseFloat(lon),
      { units: req.user?.preferences?.units || 'metric', days }
    );

    // Group by day and aggregate
    const dailyForecasts = this.aggregateToDailyForecast(forecastData.forecasts);

    res.json({
      status: 'success',
      data: {
        location: forecastData.location,
        type: 'daily',
        forecasts: dailyForecasts.slice(0, parseInt(days))
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.aggregateToDailyForecast = (hourlyForecasts) => {
  const dailyMap = new Map();

  hourlyForecasts.forEach(forecast => {
    const date = new Date(forecast.timestamp).toDateString();
    
    if (!dailyMap.has(date)) {
      dailyMap.set(date, {
        timestamp: new Date(date),
        temperatures: [],
        conditions: [],
        precipitation: 0,
        precipProb: 0,
        windSpeeds: [],
        humidity: [],
        count: 0
      });
    }

    const day = dailyMap.get(date);
    day.temperatures.push(forecast.temperature.avg);
    day.conditions.push(forecast.condition.main);
    day.precipitation += forecast.precipitation.amount || 0;
    day.precipProb = Math.max(day.precipProb, forecast.precipitation.probability || 0);
    day.windSpeeds.push(forecast.windSpeed);
    day.humidity.push(forecast.humidity);
    day.count++;
  });

  return Array.from(dailyMap.values()).map(day => ({
    timestamp: day.timestamp,
    temperature: {
      min: Math.min(...day.temperatures),
      max: Math.max(...day.temperatures),
      avg: day.temperatures.reduce((a, b) => a + b, 0) / day.temperatures.length
    },
    condition: {
      main: this.getMostCommonCondition(day.conditions)
    },
    precipitation: {
      amount: day.precipitation,
      probability: day.precipProb
    },
    windSpeed: day.windSpeeds.reduce((a, b) => a + b, 0) / day.windSpeeds.length,
    humidity: day.humidity.reduce((a, b) => a + b, 0) / day.humidity.length
  }));
};

exports.getMostCommonCondition = (conditions) => {
  const frequency = {};
  let maxCount = 0;
  let mostCommon = conditions[0];

  conditions.forEach(condition => {
    frequency[condition] = (frequency[condition] || 0) + 1;
    if (frequency[condition] > maxCount) {
      maxCount = frequency[condition];
      mostCommon = condition;
    }
  });

  return mostCommon;
};