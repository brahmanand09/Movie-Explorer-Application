const axios = require('axios');
const { apiKey, baseUrl, fallbackData } = require('../config/tmdb');
const logger = require('../utils/logger');
const { TMDBServiceError } = require('../utils/errorHandler');

class TMDBService {
  constructor() {
    this.axiosInstance = axios.create({
      baseURL: baseUrl,
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      }
    });
  }

  async discoverMovies(page = 1) {
    try {
      const response = await this.axiosInstance.get('/discover/movie', {
        params: {
          page,
          sort_by: 'popularity.desc'
        }
      });
      return response.data;
    } catch (error) {
      logger.error('TMDB discoverMovies error:', error.message);
      return fallbackData.discover;
    }
  }

  async getMovieDetails(movieId) {
    try {
      const response = await this.axiosInstance.get(`/movie/${movieId}`);
      return response.data;
    } catch (error) {
      logger.error('TMDB getMovieDetails error:', error.message);
      const fallback = fallbackData.movieDetails.find(m => m.id === movieId);
      return fallback || null;
    }
  }

  async getMovieCredits(movieId) {
    try {
      const response = await this.axiosInstance.get(`/movie/${movieId}/credits`);
      return response.data;
    } catch (error) {
      logger.error('TMDB getMovieCredits error:', error.message);
      const fallback = fallbackData.castAndCrew.find(m => m.id === movieId);
      return fallback || { id: movieId, cast: [] };
    }
  }

  async getMovieDetails(movieId) {
    try {
      const response = await this.axiosInstance.get(`/movie/${movieId}`);
      return response.data;
    } catch (error) {
      throw new TMDBServiceError(error.message);
    }
  }
}

module.exports = new TMDBService();