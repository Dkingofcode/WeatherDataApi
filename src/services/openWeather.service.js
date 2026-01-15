const axios = require('axios');
const logger = require('../utils/logger');
const weatherProviders = require('../config/weatherProviders');

class OpenWeatherService {
  constructor() {
    this.config = weatherProviders.openweathermap;
    this.client = axios.create({
      baseURL: this.config.baseUrl,
      timeout: 10000
    });
  }

  async getCurrentWeather(lat, lon, units = 'metric') {
    try {
      if (!this.config.enabled) {
        throw new Error('OpenWeatherMap API key not configured');
      }

      const response = await this.client.get(this.config.endpoints.current, {
        params: {
          lat,
          lon,
          appid: this.config.apiKey,
          units
        }
      });

      return this.normalizeCurrentWeather(response.data, units);
    } catch (error) {
      logger.error('OpenWeather API error:', error.message);
      throw error;
    }
  }

  async getForecast(lat, lon, units = 'metric') {
    try {
      const response = await this.client.get(this.config.endpoints.forecast, {
        params: {
          lat,
          lon,
          appid: this.config.apiKey,
          units
        }
      });

      return this.normalizeForecast(response.data, units);
    } catch (error) {
      logger.error('OpenWeather forecast error:', error.message);
      throw error;
    }
  }

  async getOneCall(lat, lon, units = 'metric') {
    try {
      const response = await this.client.get(this.config.endpoints.onecall, {
        params: {
          lat,
          lon,
          appid: this.config.apiKey,
          units,
          exclude: 'minutely'
        }
      });

      return response.data;
    } catch (error) {
      logger.error('OpenWeather OneCall error:', error.message);
      throw error;
    }
  }

  normalizeCurrentWeather(data, units) {
    return {
      provider: 'openweathermap',
      location: {
        type: 'Point',
        coordinates: [data.coord.lon, data.coord.lat],
        city: data.name,
        country: data.sys.country,
        timezone: data.timezone
      },
      timestamp: new Date(data.dt * 1000),
      current: {
        temperature: {
          value: data.main.temp,
          unit: units === 'metric' ? 'C' : 'F',
          feelsLike: data.main.feels_like
        },
        humidity: data.main.humidity,
        pressure: data.main.pressure,
        windSpeed: data.wind.speed,
        windDirection: data.wind.deg,
        cloudCover: data.clouds.all,
        visibility: data.visibility,
        condition: {
          main: data.weather[0].main,
          description: data.weather[0].description,
          icon: data.weather[0].icon
        }
      },
      sun: {
        sunrise: new Date(data.sys.sunrise * 1000),
        sunset: new Date(data.sys.sunset * 1000)
      },
      rawData: data
    };
  }

  normalizeForecast(data, units) {
    return {
      provider: 'openweathermap',
      location: {
        type: 'Point',
        coordinates: [data.city.coord.lon, data.city.coord.lat],
        city: data.city.name,
        country: data.city.country
      },
      type: 'hourly',
      forecasts: data.list.map(item => ({
        timestamp: new Date(item.dt * 1000),
        temperature: {
          avg: item.main.temp,
          min: item.main.temp_min,
          max: item.main.temp_max
        },
        feelsLike: {
          avg: item.main.feels_like
        },
        humidity: item.main.humidity,
        pressure: item.main.pressure,
        windSpeed: item.wind.speed,
        windDirection: item.wind.deg,
        precipitation: {
          probability: item.pop * 100,
          amount: item.rain?.['3h'] || 0
        },
        cloudCover: item.clouds.all,
        condition: {
          main: item.weather[0].main,
          description: item.weather[0].description,
          icon: item.weather[0].icon
        }
      })),
      generatedAt: new Date()
    };
  }
}

module.exports = new OpenWeatherService();