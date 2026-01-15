module.exports = {
  openweathermap: {
    name: 'OpenWeatherMap',
    baseUrl: 'https://api.openweathermap.org/data/2.5',
    apiKey: process.env.OPENWEATHER_API_KEY,
    enabled: !!process.env.OPENWEATHER_API_KEY,
    endpoints: {
      current: '/weather',
      forecast: '/forecast',
      onecall: '/onecall',
      historical: '/onecall/timemachine'
    }
  },
  weatherapi: {
    name: 'WeatherAPI.com',
    baseUrl: 'https://api.weatherapi.com/v1',
    apiKey: process.env.WEATHERAPI_KEY,
    enabled: !!process.env.WEATHERAPI_KEY,
    endpoints: {
      current: '/current.json',
      forecast: '/forecast.json',
      historical: '/history.json',
      alerts: '/alerts.json'
    }
  },
  visualcrossing: {
    name: 'Visual Crossing',
    baseUrl: 'https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services',
    apiKey: process.env.VISUALCROSSING_API_KEY,
    enabled: !!process.env.VISUALCROSSING_API_KEY,
    endpoints: {
      timeline: '/timeline'
    }
  }
};