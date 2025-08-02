const movieService = require('../services/movieService');

exports.syncMovies = async (req, res) => {
  try {
    const result = await movieService.syncMovies();
    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};