const mongoose = require('mongoose');
const {MONGODB_URI} = require('../config');
const logger = require('../utils/logger');

const connectDB = async () => {
  try {
    logger.info(`Connecting to MongoDB URL: ${MONGODB_URI}`);
    const conn = await mongoose.connect(MONGODB_URI);
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error(`MongoDB connection failed: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
