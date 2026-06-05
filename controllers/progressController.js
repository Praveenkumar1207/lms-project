const progressService = require('../services/progressService');
const {LessonProgress, Enrolment, Module, Lesson} = require('../models');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Student mark a lesson as completed
 */
const markComplete = asyncHandler(async (req, res) => {
  const {enrolmentId} = req.body;
  if (!enrolmentId) {
    throw new ApiError(400, 'enrolmentId is required in body.');
  }

  const result = await progressService.markLessonComplete(
    req.user.tenantId,
    req.user.id,
    req.params.lessonId,
    enrolmentId,
  );

  return ApiResponse.success(res, result, 'Lesson marked complete. Course progress updated.');
});

/**
 * Student log video watch time
 */
const watchProgress = asyncHandler(async (req, res) => {
  const {enrolmentId, watchedSeconds} = req.body;
  if (!enrolmentId || watchedSeconds === undefined) {
    throw new ApiError(400, 'enrolmentId and watchedSeconds are required in body.');
  }

  const progress = await progressService.updateWatchTime(
    req.user.tenantId,
    req.user.id,
    req.params.lessonId,
    enrolmentId,
    watchedSeconds,
  );

  return ApiResponse.success(res, progress, 'Watch time progress saved successfully.');
});

/**
 * Student fetch own progress details for a course
 */
const getOwnCourseProgress = asyncHandler(async (req, res) => {
  const enrolment = await Enrolment.findOne({
    studentId: req.user.id,
    courseId: req.params.courseId,
    tenantId: req.user.tenantId,
  });

  if (enrolment) {
    enrolment.markModified('updatedAt');
    await enrolment.save();
  }

  if (!enrolment) {
    throw new ApiError(404, 'Student is not enrolled in this course.');
  }

  const lessonsProgress = await LessonProgress.find({
    enrolmentId: enrolment._id,
    studentId: req.user.id,
  });

  return ApiResponse.success(
    res,
    {enrolment, lessonsProgress},
    'Student own course progress details retrieved.',
  );
});

/**
 * Teacher or Admin fetch progress details of a student for a course
 */
const getStudentCourseProgress = asyncHandler(async (req, res) => {
  const {courseId, studentId} = req.params;
  const {Course} = require('../models');

  // Verify course belongs to this tenant/teacher (except superadmin)
  const courseQuery = {_id: courseId, isDeleted: false};
  if (req.user.role !== 'superadmin') {
    courseQuery.tenantId = req.user.tenantId;
  }
  const course = await Course.findOne(courseQuery);
  if (!course) {
    throw new ApiError(404, 'Course not found or access denied.');
  }

  // Cross-tenant: student enrolment stores the student's tenantId, not the course tenantId.
  const enrolment = await Enrolment.findOne({
    studentId,
    courseId,
  });

  if (!enrolment) {
    throw new ApiError(404, 'Student enrolment not found for this course.');
  }

  const lessonsProgress = await LessonProgress.find({
    enrolmentId: enrolment._id,
    studentId,
  });

  // Fetch modules and lessons of the course to construct breakdown tree
  const modulesList = await Module.find({courseId}).sort({order: 1});
  const lessonsList = await Lesson.find({
    courseId,
    isDeleted: false,
  }).sort({order: 1});

  const lessonsMap = {};
  lessonsList.forEach((l) => {
    const mid = l.moduleId.toString();
    if (!lessonsMap[mid]) {
      lessonsMap[mid] = [];
    }
    lessonsMap[mid].push({
      lessonId: l._id,
      lessonTitle: l.title,
    });
  });

  const modulesData = modulesList.map((m) => ({
    moduleId: m._id,
    moduleTitle: m.title,
    lessons: lessonsMap[m._id.toString()] || [],
  }));

  const completedLessons = lessonsProgress
    .filter((lp) => lp.isCompleted)
    .map((lp) => lp.lessonId);

  return ApiResponse.success(
    res,
    {
      enrolment,
      lessonsProgress,
      completionPercentage: enrolment.progressPercent || 0,
      completedLessons,
      completedAt: enrolment.completedAt,
      modules: modulesData,
    },
    'Learner course progress details retrieved.',
  );
});

module.exports = {
  markComplete,
  watchProgress,
  getOwnCourseProgress,
  getStudentCourseProgress,
};
