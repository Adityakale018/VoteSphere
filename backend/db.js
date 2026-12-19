const mongoose = require('mongoose');

async function connectDB() {
  const mongoURL = process.env.MONGODB_URL;
  if (!mongoURL) {
    throw new Error('MONGODB_URL is missing. Add it to backend/.env.');
  }

  await mongoose.connect(mongoURL, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log('Connected to MongoDB');
}

module.exports = connectDB;
