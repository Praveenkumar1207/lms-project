// eslint-disable-next-line
const mongoose = require('mongoose');
const connectDB = require('./connections/database');
const logger = require('./utils/logger');

// Import all models from the centralized models entry point
const {
  Tenant,
  User,
  RefreshToken,
  Category,
  Course,
  Module,
  Lesson,
  Enrolment,
  LessonProgress,
  Quiz,
  Question,
  QuizAttempt,
  Certificate,
  Announcement,
  MediaAsset,
  AuditLog,
  Purchase,
  TenantRequest,
  Counter,
} = require('./models');

const seedData = async () => {
  try {
    await connectDB();

    logger.info('[SEED] Purging existing database collections...');
    await Tenant.deleteMany({});
    await User.deleteMany({});
    await RefreshToken.deleteMany({});
    await Category.deleteMany({});
    await Course.deleteMany({});
    await Module.deleteMany({});
    await Lesson.deleteMany({});
    await Enrolment.deleteMany({});
    await LessonProgress.deleteMany({});
    await Quiz.deleteMany({});
    await Question.deleteMany({});
    await QuizAttempt.deleteMany({});
    await Certificate.deleteMany({});
    await Announcement.deleteMany({});
    await MediaAsset.deleteMany({});
    await AuditLog.deleteMany({});
    await Purchase.deleteMany({});
    await TenantRequest.deleteMany({});
    await Counter.deleteMany({});

    logger.info('[SEED] Seeding Platform Super Administrator...');
    await User.create({
      name: 'Super Admin',
      email: 'admin@platform.com',
      passwordHash: 'admin@123',
      role: 'superadmin',
      tenantId: null,
      isActive: true,
    });

    logger.info('\n==================================================');
    logger.info('            DATABASE SEEDING COMPLETED            ');
    logger.info('==================================================');
    logger.info('Credentials Details:');
    logger.info('--------------------------------------------------');
    logger.info('1. Super Admin:');
    logger.info('   - Email:    admin@platform.com');
    logger.info('   - Password: admin@123');
    logger.info('==================================================\n');

    process.exit(0);
  } catch (error) {
    logger.error(`Seeding database failed: ${error.message}`);
    if (error.stack) logger.error(error.stack);
    process.exit(1);
  }
};

seedData();
