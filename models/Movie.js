const mongoose = require('mongoose');

const MovieSchema = new mongoose.Schema({
  tmdb_id: { type: Number, unique: true, required: true },
  title: { type: String, required: true },
  original_title: String,
  overview: String,
  release_date: Date,
  popularity: Number,
  vote_average: Number,
  vote_count: Number,
  poster_path: String,
  backdrop_path: String,
  runtime: Number,
  budget: Number,
  revenue: Number,
  homepage: String,
  imdb_id: String,
  status: String,
  tagline: String,
  genres: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Genre' }],
  production_companies: [{
    id: Number,
    name: String,
    logo_path: String,
    origin_country: String
  }],
  production_countries: [{
    iso_3166_1: String,
    name: String
  }],
  spoken_languages: [{
    english_name: String,
    iso_639_1: String,
    name: String
  }]
}, { timestamps: true });

module.exports = mongoose.model('Movie', MovieSchema);