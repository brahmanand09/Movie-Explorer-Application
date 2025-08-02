const movieService = require('../services/movieService');

exports.getMovies = async (req, res) => {
  try {
    const movies = await movieService.getMovies(req.query);
    res.status(200).json(movies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};