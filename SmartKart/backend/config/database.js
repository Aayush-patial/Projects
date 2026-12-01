const mongoose = require('mongoose');

async function connectDatabase(uri) {
  await mongoose.connect(uri);
  console.log('MongoDB connected successfully.');
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) await mongoose.connection.close();
}

module.exports = { connectDatabase, disconnectDatabase };
