const mongoose = require('mongoose');

const forecastSchema = new mongoose.Schema({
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
    country: String
  },
  provider: String,
  type: {
    type: String,
    enum: ['hourly', 'daily', 'extended'],
    required: true
  },
  forecasts: [{
    timestamp: Date,
    temperature: {
      min: Number,
      max: Number,
      avg: Number
    },
    feelsLike: {
      min: Number,
      max: Number
    },
    humidity: Number,
    pressure: Number,
    windSpeed: Number,
    windDirection: Number,
    precipitation: {
      probability: Number,
      amount: Number,
      type: String
    },
    cloudCover: Number,
    uvIndex: Number,
    condition: {
      main: String,
      description: String,
      icon: String
    }
  }],
  generatedAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    index: true
  }
}, {
  timestamps: true
});

forecastSchema.index({ 'location.coordinates': '2dsphere' });
forecastSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Forecast', forecastSchema);