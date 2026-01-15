const mongoose = require('mongoose');
const crypto = require('crypto');

const apiKeySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  key: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  prefix: {
    type: String,
    required: true
  },
  hashedKey: {
    type: String,
    required: true
  },
  permissions: [{
    type: String,
    enum: ['weather.read', 'forecast.read', 'alerts.read', 'analytics.read', 'historical.read']
  }],
  rateLimit: {
    requestsPerMinute: {
      type: Number,
      default: 60
    },
    requestsPerHour: {
      type: Number,
      default: 1000
    },
    requestsPerDay: {
      type: Number,
      default: 10000
    }
  },
  usage: {
    totalRequests: {
      type: Number,
      default: 0
    },
    lastUsedAt: Date,
    requestsToday: {
      type: Number,
      default: 0
    },
    resetDate: Date
  },
  restrictions: {
    allowedIPs: [String],
    allowedDomains: [String]
  },
  isActive: {
    type: Boolean,
    default: true
  },
  expiresAt: Date
}, {
  timestamps: true
});

// Indexes
apiKeySchema.index({ key: 1 });
apiKeySchema.index({ user: 1, isActive: 1 });

// Generate API key
apiKeySchema.statics.generateKey = function() {
  const key = crypto.randomBytes(32).toString('hex');
  const prefix = 'wapi_' + crypto.randomBytes(4).toString('hex');
  const fullKey = `${prefix}_${key}`;
  const hashedKey = crypto.createHash('sha256').update(fullKey).digest('hex');
  
  return { fullKey, prefix, hashedKey };
};

// Verify API key
apiKeySchema.statics.verifyKey = async function(providedKey) {
  const hashedKey = crypto.createHash('sha256').update(providedKey).digest('hex');
  return await this.findOne({ hashedKey, isActive: true }).populate('user');
};

// Check if rate limit exceeded
apiKeySchema.methods.checkRateLimit = function() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  if (!this.usage.resetDate || this.usage.resetDate < today) {
    this.usage.requestsToday = 0;
    this.usage.resetDate = today;
  }
  
  return this.usage.requestsToday >= this.rateLimit.requestsPerDay;
};

// Increment usage
apiKeySchema.methods.incrementUsage = async function() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  
  if (!this.usage.resetDate || this.usage.resetDate < today) {
    this.usage.requestsToday = 1;
    this.usage.resetDate = today;
  } else {
    this.usage.requestsToday += 1;
  }
  
  this.usage.totalRequests += 1;
  this.usage.lastUsedAt = now;
  
  await this.save();
};

module.exports = mongoose.model('ApiKey', apiKeySchema);