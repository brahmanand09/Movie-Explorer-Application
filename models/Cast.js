const mongoose = require('mongoose');

const CastSchema = new mongoose.Schema({
  tmdb_id: { type: Number, required: true },
  name: { type: String, required: true },
  character: String,
  profile_path: String,
  popularity: Number,
  order: Number,
  movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie' }
});

module.exports = mongoose.model('Cast', CastSchema);