const Movie = require('../models/Movie');
const Genre = require('../models/Genre');
const Cast = require('../models/Cast');
const tmdbService = require('./tmdbService');

class MovieService {
  async syncMovies() {
    try {
      let page = 1;
      let totalMovies = 0;
      const movieIds = [];

      // Fetch movie IDs first
      while (totalMovies < 500) {
        const data = await tmdbService.discoverMovies(page);
        const results = data.results || [];
        
        for (const movie of results) {
          if (totalMovies >= 500) break;
          movieIds.push(movie.id);
          totalMovies++;
        }

        if (results.length === 0 || page >= data.total_pages) break;
        page++;
      }

      // Process each movie
      for (const movieId of movieIds) {
        await this.processMovie(movieId);
      }

      return { success: true, message: `Synced ${totalMovies} movies` };
    } catch (error) {
      throw error;
    }
  }

  async processMovie(movieId) {
    try {
      // Check if movie already exists
      const existingMovie = await Movie.findOne({ tmdb_id: movieId });
      if (existingMovie) return existingMovie;

      // Fetch details and credits
      const details = await tmdbService.getMovieDetails(movieId);
      if (!details) return null;

      const credits = await tmdbService.getMovieCredits(movieId);

      // Process genres
      const genreIds = [];
      if (details.genres && details.genres.length > 0) {
        for (const genre of details.genres) {
          let genreDoc = await Genre.findOne({ tmdb_id: genre.id });
          if (!genreDoc) {
            genreDoc = new Genre({
              tmdb_id: genre.id,
              name: genre.name
            });
            await genreDoc.save();
          }
          genreIds.push(genreDoc._id);
        }
      }

      // Create movie
      const movie = new Movie({
        tmdb_id: details.id,
        title: details.title,
        original_title: details.original_title,
        overview: details.overview,
        release_date: details.release_date,
        popularity: details.popularity,
        vote_average: details.vote_average,
        vote_count: details.vote_count,
        poster_path: details.poster_path,
        backdrop_path: details.backdrop_path,
        runtime: details.runtime,
        budget: details.budget,
        revenue: details.revenue,
        homepage: details.homepage,
        imdb_id: details.imdb_id,
        status: details.status,
        tagline: details.tagline,
        genres: genreIds,
        production_companies: details.production_companies || [],
        production_countries: details.production_countries || [],
        spoken_languages: details.spoken_languages || []
      });

      await movie.save();

      // Process cast
      if (credits.cast && credits.cast.length > 0) {
        const castMembers = credits.cast.slice(0, 10).map(cast => ({
          tmdb_id: cast.id,
          name: cast.name,
          character: cast.character,
          profile_path: cast.profile_path,
          popularity: cast.popularity,
          order: cast.order,
          movie: movie._id
        }));

        await Cast.insertMany(castMembers);
      }

      return movie;
    } catch (error) {
      throw error;
    }
  }

  async getMovies({ page = 1, limit = 20, year, genres, without_genres, sort, search }) {
    try {
      const query = {};
      const sortOptions = {};

      // Year filter
      if (year) {
        query.release_date = {
          $gte: new Date(`${year}-01-01`),
          $lte: new Date(`${year}-12-31`)
        };
      }

      // Genre filters
      if (genres) {
        const genreIds = await Genre.find({ name: { $in: genres.split(',') } }).select('_id');
        query.genres = { $all: genreIds.map(g => g._id) };
      }

      if (without_genres) {
        const genreIds = await Genre.find({ name: { $in: without_genres.split(',') } }).select('_id');
        query.genres = { $nin: genreIds.map(g => g._id) };
      }

      // Search
      if (search) {
        const searchRegex = new RegExp(search, 'i');
        query.$or = [
          { title: searchRegex },
          { original_title: searchRegex },
          { 'cast.name': searchRegex }
        ];
      }

      // Sort options
      if (sort) {
        const [field, direction] = sort.split('.');
        const validFields = ['popularity', 'vote_average', 'vote_count', 'release_date', 'revenue', 'title'];
        if (validFields.includes(field)) {
          sortOptions[field] = direction === 'desc' ? -1 : 1;
        }
      } else {
        sortOptions.popularity = -1; // Default sort
      }

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        sort: sortOptions,
        populate: 'genres'
      };

      const movies = await Movie.paginate(query, options);
      return movies;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new MovieService();