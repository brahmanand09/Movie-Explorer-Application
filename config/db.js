const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const connectionString = process.env.MONGO_URI || 'mongodb://localhost:27017/movie-explorer';
    
    await mongoose.connect(connectionString, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB Connected...');
  } catch (err) {
    console.error('Database connection error:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;