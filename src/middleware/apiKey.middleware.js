const ApiKey = require('../models/ApiKey.model');
const ApiError = require('../utils/ApiError');
const logger = require('../utils/logger');

exports.validateApiKey = async (req, res, next) => {
  try {
    // Check for API key in header or query
    const apiKey = req.headers['x-api-key'] || req.query.apiKey;

    if (!apiKey) {
      throw new ApiError('API key required', 401);
    }

    // Verify API key
    const keyDoc = await ApiKey.verifyKey(apiKey);

    if (!keyDoc) {
      throw new ApiError('Invalid API key', 401);
    }

    // Check if key is expired
    if (keyDoc.expiresAt && keyDoc.expiresAt < new Date()) {
      throw new ApiError('API key has expired', 401);
    }

    // Check rate limit
    if (keyDoc.checkRateLimit()) {
      throw new ApiError('API key rate limit exceeded', 429);
    }

    // Check IP restrictions
    if (keyDoc.restrictions.allowedIPs.length > 0) {
      const clientIP = req.ip;
      if (!keyDoc.restrictions.allowedIPs.includes(clientIP)) {
        throw new ApiError('IP address not allowed for this API key', 403);
      }
    }

    // Increment usage
    await keyDoc.incrementUsage();

    // Attach key and user to request
    req.apiKey = keyDoc;
    req.user = keyDoc.user;

    next();
  } catch (error) {
    next(error);
  }
};

exports.checkPermission = (permission) => {
  return (req, res, next) => {
    if (!req.apiKey.permissions.includes(permission)) {
      return next(new ApiError('Insufficient permissions', 403));
    }
    next();
  };
};