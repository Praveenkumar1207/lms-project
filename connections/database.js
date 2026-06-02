const mongoose = require('mongoose');
const {MONGODB_URI} = require('../config');

const connectDB = async () => {
  try {
    console.log(`[INFO] Connecting to MongoDB URL: ${MONGODB_URI}`);
    const conn = await mongoose.connect(MONGODB_URI);
    console.log(`[INFO] MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[ERROR] MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
