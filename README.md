# Weather Data API - Production Ready

A comprehensive, production-grade weather data API providing real-time weather, forecasts, alerts, and analytics from multiple providers.

## 🌟 Features

### Core Features
- ✅ **Real-time Weather** - Current conditions for any location worldwide
- ✅ **Weather Forecasts** - Hourly, daily, and extended forecasts
- ✅ **Historical Data** - Access to past weather data
- ✅ **Weather Alerts** - Severe weather warnings and notifications
- ✅ **Analytics** - Climate trends, averages, and insights
- ✅ **Multi-Provider** - OpenWeatherMap, WeatherAPI, Visual Crossing

### Technical Features
- 🔐 **API Key Management** - Secure key generation and tracking
- 🔐 **Rate Limiting** - Per-user and per-key limits
- ⚡ **Redis Caching** - High-performance caching layer
- 📊 **Usage Analytics** - Track API usage and statistics
- 🌍 **Geolocation** - IP-based and GPS support
- 📏 **Multiple Units** - Metric, Imperial, Standard
- 📚 **API Documentation** - Interactive Swagger docs
- 🐳 **Docker Ready** - Full containerization

## 📋 Prerequisites

- Node.js >= 18.0.0
- MongoDB >= 6.0
- Redis >= 7.0
- Weather API keys (OpenWeatherMap, WeatherAPI, etc.)

## 🚀 Quick Start

### 1. Installation

```bash
git clone https://github.com/yourusername/weather-data-api.git
cd weather-data-api
npm install
```

### 2. Configuration

```bash
cp .env.example .env
# Edit .env with your configuration
```

Required API keys:
- OpenWeatherMap: https://openweathermap.org/api
- WeatherAPI: https://www.weatherapi.com/
- Visual Crossing: https://www.visualcrossing.com/

### 3. Start Application

```bash
# Development
npm run dev

# Production
npm start

# Docker
docker-compose up -d
```

### 4. Access API

- **API**: http://localhost:5000
- **Documentation**: http://localhost:5000/api-docs
- **Health Check**: http://localhost:5000/health

## 📖 API Endpoints

### Authentication
```bash
POST /api/v1/auth/register    # Register new user & get API key
POST /api/v1/auth/login       # Login user
```

### Weather
```bash
GET /api/v1/weather/current?lat=40.7128&lon=-74.0060    # Current weather
GET /api/v1/weather/city/:city                           # Weather by city
GET /api/v1/weather/ip                                   # Weather by IP
POST /api/v1/weather/multiple                            # Multiple locations
GET /api/v1/weather/historical                           # Historical data
```

### Forecasts
```bash
GET /api/v1/forecast/hourly?lat=40.7128&lon=-74.0060&hours=24    # Hourly forecast
GET /api/v1/forecast/daily?lat=40.7128&lon=-74.0060&days=7       # Daily forecast
```

### Alerts
```bash
GET /api/v1/alerts?lat=40.7128&lon=-74.0060    # Weather alerts
GET /api/v1/alerts/:id                          # Alert details
```

## 🔑 API Key Usage

All weather endpoints require an API key:

```bash
# Header
curl -H "X-API-Key: wapi_xxxxx_xxxxxxxx" \
  "http://localhost:5000/api/v1/weather/current?lat=40.7128&lon=-74.0060"

# Query parameter
curl "http://localhost:5000/api/v1/weather/current?lat=40.7128&lon=-74.0060&apiKey=wapi_xxxxx_xxxxxxxx"
```

## 📊 Usage Example

```javascript
const axios = require('axios');

const API_KEY = 'your_api_key_here';
const BASE_URL = 'http://localhost:5000/api/v1';

// Get current weather
const weather = await axios.get(`${BASE_URL}/weather/current`, {
  params: {
    lat: 40.7128,
    lon: -74.0060,
    units: 'metric'
  },
  headers: {
    'X-API-Key': API_KEY
  }
});

console.log(weather.data);
```

## 🔒 Security Features

- API key authentication
- Rate limiting per key
- IP restrictions (optional)
- JWT tokens for user auth
- Password hashing with bcrypt
- Helmet.js security headers
- Request validation
- CORS configuration

## ⚡ Performance

- Redis caching (10-30 min TTL)
- MongoDB indexing
- Response compression
- Aggregated weather data
- Scheduled background jobs

## 📦 Deployment

### Heroku
```bash
heroku create your-weather-api
heroku addons:create mongolab:sandbox
heroku addons:create heroku-redis:hobby-dev
git push heroku main
```

### Docker
```bash
docker-compose up -d
```

### AWS/DigitalOcean
Use the provided Dockerfile and docker-compose.yml

## 🧪 Testing

```bash
npm test
npm run test:coverage
```

## 📈 Subscription Plans

- **Free**: 1,000 requests/day
- **Basic**: 10,000 requests/day
- **Pro**: 100,000 requests/day
- **Enterprise**: Unlimited

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push to branch
5. Open Pull Request

## 📄 License

MIT License

## 👨‍💻 Author

Your Name - [@yourhandle](https://twitter.com/yourhandle)

## 🙏 Acknowledgments

- OpenWeatherMap
- WeatherAPI
- Visual Crossing
- Express.js community

---

**⚠️ Note**: Get your weather API keys before deploying to production!
```

## 🎯 Production Checklist

- [ ] Weather API keys configured
- [ ] MongoDB secured with authentication
- [ ] Redis password set
- [ ] JWT secrets changed
- [ ] SSL/TLS certificates installed
- [ ] Rate limits configured
- [ ] Error tracking setup (Sentry)
- [ ] Monitoring configured
- [ ] Backups automated
- [ ] Documentation updated
- [ ] Load testing completed