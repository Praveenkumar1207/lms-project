const mongoose = require('mongoose');
const config = require('./config');

async function run() {
  await mongoose.connect(config.MONGODB_URI || config.mongoURI);
  console.log('Connected to MongoDB');

  const Course = mongoose.model('Course', new mongoose.Schema({}, {strict: false}));

  const allCount = await Course.countDocuments({});
  const isDeletedFalseCount = await Course.countDocuments({isDeleted: false});
  const isDeletedNeTrueCount = await Course.countDocuments({isDeleted: {$ne: true}});

  console.log(`Total Courses in DB: ${allCount}`);
  console.log(`Courses with { isDeleted: false }: ${isDeletedFalseCount}`);
  console.log(`Courses with { isDeleted: { $ne: true } }: ${isDeletedNeTrueCount}`);

  await mongoose.disconnect();
}

run().catch(console.error);
