const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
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
    affectedArea: String
  },
  type: {
    type: String,
    enum: ['severe_weather', 'storm', 'flood', 'heat', 'cold', 'wind', 'snow', 'ice', 'fog', 'other'],
    required: true
  },
  severity: {
    type: String,
    enum: ['minor', 'moderate', 'severe', 'extreme'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: String,
  instructions: String,
  startTime: {
    type: Date,
    required: true
  },
  endTime: Date,
  source: String,
  provider: String,
  isActive: {
    type: Boolean,
    default: true
  },
  notifiedUsers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }]
}, {
  timestamps: true
});

alertSchema.index({ 'location.coordinates': '2dsphere' });
alertSchema.index({ isActive: 1, startTime: 1 });
alertSchema.index({ type: 1, severity: 1 });

module.exports = mongoose.model('Alert', alertSchema);