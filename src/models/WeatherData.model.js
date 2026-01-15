const mongoose = require('mongoose');

const weatherDataSchema = new mongoose.Schema({
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number],
      required: true,
      index: '2dsphere'
    },
    city: String,
    country: String,
    timezone: String
  },
  timestamp: {
    type: Date,
    required: true,
    index: true
  },
  provider: {
    type: String,
    enum: ['openweathermap', 'weatherapi', 'visualcrossing', 'aggregated'],
    required: true
  },
  current: {
    temperature: {
      value: Number,
      unit: String,
      feelsLike: Number
    },
    humidity: Number,
    pressure: Number,
    windSpeed: Number,
    windDirection: Number,
    cloudCover: Number,
    visibility: Number,
    uvIndex: Number,
    dewPoint: Number,
    condition: {
      main: String,
      description: String,
      icon: String
    },
    precipitation: {
      rain: Number,
      snow: Number
    }
  },
  sun: {
    sunrise: Date,
    sunset: Date
  },
  moon: {
    phase: Number,
    illumination: Number
  },
  airQuality: {
    aqi: Number,
    pm2_5: Number,
    pm10: Number,
    o3: Number,
    no2: Number,
    so2: Number,
    co: Number
  },
  rawData: mongoose.Schema.Types.Mixed,
  expiresAt: {
    type: Date,
    index: true
  }
}, {
  timestamps: true
});

// Indexes
weatherDataSchema.index({ 'location.coordinates': '2dsphere' });
weatherDataSchema.index({ timestamp: -1, provider: 1 });
weatherDataSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Static method to find nearest weather data
weatherDataSchema.statics.findNearest = function(longitude, latitude, maxDistance = 50000) {
  return this.findOne({
    'location.coordinates': {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [longitude, latitude]
        },
        $maxDistance: maxDistance
      }
    },
    timestamp: { $gte: new Date(Date.now() - 30 * 60 * 1000) } // Last 30 minutes
  }).sort('-timestamp');
};

module.exports = mongoose.model('WeatherData', weatherDataSchema);