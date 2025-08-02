module.exports = {
  apiKey: process.env.TMDB_API_KEY,
  accessToken: process.env.TMDB_ACCESS_TOKEN,
  baseUrl: 'https://api.themoviedb.org/3',
  fallbackData: require('../fallbackData.json')
};