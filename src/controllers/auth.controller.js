const jwt = require('jsonwebtoken');
const User = require('../models/User.model');
const ApiKey = require('../models/ApiKey.model');
const ApiError = require('../utils/ApiError');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d'
  });

  const refreshToken = jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  });

  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const { email, password, firstName, lastName } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      throw new ApiError('User already exists', 400);
    }

    const user = await User.create({
      email,
      password,
      firstName,
      lastName,
      role: 'user',
      subscription: {
        plan: 'free',
        isActive: true
      }
    });

    // Create default API key
    const { fullKey, prefix, hashedKey } = ApiKey.generateKey();
    
    const apiKey = await ApiKey.create({
      user: user._id,
      name: 'Default Key',
      key: fullKey,
      prefix,
      hashedKey,
      permissions: ['weather.read', 'forecast.read', 'alerts.read'],
      rateLimit: {
        requestsPerMinute: 10,
        requestsPerHour: 100,
        requestsPerDay: 1000
      }
    });

    user.apiKeys.push(apiKey._id);
    await user.save();

    const tokens = generateTokens(user._id);

    res.status(201).json({
      status: 'success',
      message: 'User registered successfully',
      data: {
        user,
        apiKey: fullKey,
        tokens
      }
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      throw new ApiError('Invalid credentials', 401);
    }

    if (!user.isActive) {
      throw new ApiError('Account is deactivated', 403);
    }

    user.lastLogin = new Date();
    await user.save();

    const tokens = generateTokens(user._id);

    res.json({
      status: 'success',
      data: {
        user,
        tokens
      }
    });
  } catch (error) {
    next(error);
  }
};
