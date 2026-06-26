const {LessonProgress} = require('../models');
const {Enrolment} = require('../models');
const {Course} = require('../models');
const {Lesson} = require('../models');
const {Quiz} = require('../models');
const {QuizAttempt} = require('../models');
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');

const markLessonComplete = async (tenantId, studentId, lessonId, enrolmentId) => {
  // 1. Verify enrolment exists
  // eslint-disable-next-line
  const enrolment = await Enrolment.findOne({_id: enrolmentId, tenantId, studentId, status: 'active'});
  if (!enrolment) {
    throw new ApiError(404, 'Active enrolment not found.');
  }

  // 2. Verify lesson exists
  // eslint-disable-next-line
  const lesson = await Lesson.findOne({_id: lessonId, courseId: enrolment.courseId, isDeleted: false});
  if (!lesson) {
    throw new ApiError(404, 'Lesson not found in this course.');
  }

  // 3. Upsert LessonProgress
  await LessonProgress.findOneAndUpdate(
    {enrolmentId, lessonId, studentId, tenantId},
    {
      courseId: enrolment.courseId,
      isCompleted: true,
      completedAt: new Date(),
    },
    {upsert: true, new: true},
  );

  // 4. Update last accessed lesson
  enrolment.lastAccessedLessonId = lessonId;
  await enrolment.save();

  // 5. Recalculate progress
  return recalculateCourseProgress(tenantId, studentId, enrolment.courseId);
};

const updateWatchTime = async (tenantId, studentId, lessonId, enrolmentId, watchedSeconds) => {
  // eslint-disable-next-line
  const enrolment = await Enrolment.findOne({_id: enrolmentId, tenantId, studentId, status: 'active'});
  if (!enrolment) {
    throw new ApiError(404, 'Active enrolment not found.');
  }

  // eslint-disable-next-line
  const lesson = await Lesson.findOne({_id: lessonId, courseId: enrolment.courseId, isDeleted: false});
  if (!lesson) {
    throw new ApiError(404, 'Lesson not found in this course.');
  }

  // Upsert progress with watch time increment or set
  const progress = await LessonProgress.findOneAndUpdate(
    {enrolmentId, lessonId, studentId, tenantId},
    {
      courseId: enrolment.courseId,
      $set: {watchedSeconds},
    },
    {upsert: true, new: true},
  );

  return progress;
};

const recalculateCourseProgress = async (tenantId, studentId, courseId) => {
  const enrolment = await Enrolment.findOne({courseId, studentId, tenantId});
  if (!enrolment) {
    throw new ApiError(404, 'Enrolment not found.');
  }

  const course = await Course.findOne({_id: courseId, isDeleted: false});
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  // Get total lesson count directly from DB to avoid counter drift
  const totalLessons = await Lesson.countDocuments({
    courseId,
    isDeleted: false,
  });

  // Sync Course totalLessons if drifted
  if (totalLessons !== course.totalLessons) {
    await Course.updateOne({_id: course._id}, {totalLessons});
    course.totalLessons = totalLessons;
  }

  // Query all published quizzes for the course
  const publishedQuizzes = await Quiz.find({courseId, isPublished: true});
  const totalQuizzes = publishedQuizzes.length;
  const totalItems = totalLessons + totalQuizzes;

  if (totalItems === 0) {
    enrolment.progressPercent = 100;
    enrolment.completedLessons = 0;
    if (enrolment.status !== 'completed') {
      enrolment.status = 'completed';
      enrolment.completedAt = new Date();
    }
    await enrolment.save();
    await checkCourseCompletion(tenantId, studentId, courseId, enrolment);
    return {enrolment};
  }

  // Count completed lessons
  const completedLessonsCount = await LessonProgress.countDocuments({
    enrolmentId: enrolment._id,
    isCompleted: true,
  });

  // Count passed quizzes based on the most recent attempt for each quiz
  let passedQuizzesCount = 0;
  for (const quiz of publishedQuizzes) {
    const latestAttempt = await QuizAttempt.findOne({
      quizId: quiz._id,
      studentId,
      enrolmentId: enrolment._id,
    }).sort({submittedAt: -1});
    if (latestAttempt && latestAttempt.isPassed) {
      passedQuizzesCount++;
    }
  }

  const completedItems = completedLessonsCount + passedQuizzesCount;

  // Calculate percentage
  const progressPercent = Math.min(
    Math.round((completedItems / totalItems) * 100),
    100,
  );

  enrolment.progressPercent = progressPercent;
  enrolment.completedLessons = completedLessonsCount;

  if (progressPercent < 100 && enrolment.status === 'completed') {
    enrolment.status = 'active';
    enrolment.completedAt = null;
  }

  await enrolment.save();

  // Check if course is now fully complete (which triggers certificates if all quizzes are passed)
  const certificateIssued = await checkCourseCompletion(tenantId, studentId, courseId, enrolment);

  return {
    enrolment,
    certificateIssued,
  };
};

const checkCourseCompletion = async (tenantId, studentId, courseId, enrolment) => {
  if (enrolment.progressPercent < 100) {
    return false;
  }

  // Find all published quizzes for the course (no tenantId constraint as
  // courses/quizzes can be cross-tenant)
  const publishedQuizzes = await Quiz.find({courseId, isPublished: true});
  if (publishedQuizzes.length > 0) {
    // Check if the student has passed attempts for all published quizzes
    // based on their latest attempts
    let passedQuizzesCount = 0;
    for (const quiz of publishedQuizzes) {
      const latestAttempt = await QuizAttempt.findOne({
        quizId: quiz._id,
        studentId,
        enrolmentId: enrolment._id,
      }).sort({submittedAt: -1});
      if (latestAttempt && latestAttempt.isPassed) {
        passedQuizzesCount++;
      }
    }

    if (passedQuizzesCount < publishedQuizzes.length) {
      // Revert status to active if it was completed somehow
      if (enrolment.status === 'completed') {
        enrolment.status = 'active';
        enrolment.completedAt = null;
        await enrolment.save();
      }
      return false;
    }
  }

  // All lessons done + all quizzes passed!
  if (enrolment.status !== 'completed') {
    enrolment.status = 'completed';
    enrolment.completedAt = new Date();
    await enrolment.save();

    // Call CertificateService to issue the certificate
    try {
      const certificateService = require('./certificateService'); // lazy require
      await certificateService.issueCertificate(studentId, courseId, tenantId);
      return true;
    } catch (error) {
      logger.error(
        `Failed to issue certificate for student ${studentId} ` +
        `in course ${courseId}: ${error.message}`,
      );
      return false;
    }
  }

  return false;
};

module.exports = {
  markLessonComplete,
  updateWatchTime,
  recalculateCourseProgress,
  checkCourseCompletion,
};
