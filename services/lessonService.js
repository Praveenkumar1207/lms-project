const {Lesson, Module, Course, Enrolment} = require('../models');
const ApiError = require('../utils/apiError');

const validateVideoLesson = (type, videoUrl, videoDuration) => {
  if (type === 'video' && videoUrl && videoDuration !== undefined && videoDuration !== null) {
    const maxSeconds = 3600;
    if (Number(videoDuration) > maxSeconds) {
      throw new ApiError(400, `videoDuration exceeds maximum of ${maxSeconds} seconds (1 hour).`);
    }
  }
};

const createLesson = async (tenantId, courseId, moduleId, data) => {
  const {
    title,
    order,
    type,
    videoUrl,
    mediaAssetId,
    videoDuration,
    textContent,
    resources,
    isFreePreview,
  } = data;

  // Verify Course & Module exist and are active
  const course = await Course.findOne({_id: courseId, tenantId, isDeleted: false});
  if (!course) {
    throw new ApiError(404, 'Associated course not found.');
  }

  const moduleObj = await Module.findOne({_id: moduleId, courseId, tenantId, isDeleted: false});
  if (!moduleObj) {
    throw new ApiError(404, 'Associated module not found.');
  }

  // Determine order if not specified
  let finalOrder = order;
  if (finalOrder === undefined) {
    const lastLesson = await Lesson.findOne({moduleId, isDeleted: false}).sort({order: -1});
    finalOrder = lastLesson ? lastLesson.order + 1 : 1;
  }

  validateVideoLesson(type, videoUrl, videoDuration);

  const lesson = await Lesson.create({
    tenantId,
    courseId,
    moduleId,
    title,
    order: finalOrder,
    type,
    videoUrl: videoUrl || '',
    mediaAssetId: mediaAssetId || null,
    videoDuration: videoDuration || 0,
    textContent: textContent || '',
    resources: resources || [],
    isFreePreview: isFreePreview || false,
  });

  // Increment denormalized total count on Course & Module
  await Course.updateOne({_id: courseId}, {$inc: {totalLessons: 1}});
  await Module.updateOne({_id: moduleId}, {$inc: {totalLessons: 1}});

  return lesson;
};

const getLesson = async (tenantId, courseId, moduleId, lessonId, userRole, userId) => {
  const query = {
    _id: lessonId,
    moduleId,
    courseId,
    isDeleted: false,
  };
  if (userRole !== 'superadmin') {
    if (userRole !== 'student') {
      query.tenantId = tenantId;
    }
  }
  const lesson = await Lesson.findOne(query);

  if (!lesson) {
    throw new ApiError(404, 'Lesson not found.');
  }

  if (userRole === 'student' && !lesson.isFreePreview) {
    const isEnrolled = await Enrolment.findOne({
      studentId: userId,
      courseId,
      status: {$in: ['active', 'completed']},
    });
    if (!isEnrolled) {
      throw new ApiError(402, 'Enrolment or payment required to access this lesson.');
    }
  }

  return lesson;
};

const updateLesson = async (tenantId, courseId, moduleId, lessonId, data) => {
  // eslint-disable-next-line
  const {title, order, type, videoUrl, mediaAssetId, videoDuration, textContent, resources, isFreePreview} = data;
  const updates = {};

  if (title !== undefined) updates.title = title;
  if (order !== undefined) updates.order = order;
  if (type !== undefined) updates.type = type;
  if (videoUrl !== undefined) updates.videoUrl = videoUrl;
  if (mediaAssetId !== undefined) updates.mediaAssetId = mediaAssetId;
  if (videoDuration !== undefined) updates.videoDuration = videoDuration;
  if (textContent !== undefined) updates.textContent = textContent;
  if (resources !== undefined) updates.resources = resources;
  if (isFreePreview !== undefined) updates.isFreePreview = isFreePreview;

  // Fetch existing lesson to validate resulting state before applying updates
  // eslint-disable-next-line
  const existing = await Lesson.findOne({_id: lessonId, moduleId, courseId, tenantId, isDeleted: false});
  if (!existing) {
    throw new ApiError(404, 'Lesson not found.');
  }

  const resultingType = updates.type !== undefined ? updates.type : existing.type;
  const resultingVideoUrl = updates.videoUrl !== undefined ? updates.videoUrl : existing.videoUrl;
  // eslint-disable-next-line
  const resultingVideoDuration = updates.videoDuration !== undefined ? updates.videoDuration : existing.videoDuration;

  validateVideoLesson(resultingType, resultingVideoUrl, resultingVideoDuration);

  const lesson = await Lesson.findOneAndUpdate(
    {_id: lessonId, moduleId, courseId, tenantId, isDeleted: false},
    updates,
    {new: true, runValidators: true},
  );

  if (!lesson) {
    throw new ApiError(404, 'Lesson not found.');
  }

  return lesson;
};

const deleteLesson = async (tenantId, courseId, moduleId, lessonId) => {
  const lesson = await Lesson.findOneAndUpdate(
    {_id: lessonId, moduleId, courseId, tenantId, isDeleted: false},
    {isDeleted: true},
    {new: true},
  );

  if (!lesson) {
    throw new ApiError(404, 'Lesson not found.');
  }

  await Course.updateOne({_id: courseId}, {$inc: {totalLessons: -1}});
  await Module.updateOne({_id: moduleId}, {$inc: {totalLessons: -1}});

  return lesson;
};

const reorderLessons = async (tenantId, courseId, moduleId, orderedLessonIds) => {
  const moduleObj = await Module.findOne({_id: moduleId, courseId, tenantId, isDeleted: false});
  if (!moduleObj) {
    throw new ApiError(404, 'Module not found.');
  }

  const bulkOperations = orderedLessonIds.map((lessonId, index) => {
    return Lesson.updateOne(
      {_id: lessonId, moduleId, courseId, tenantId, isDeleted: false},
      {order: index + 1},
    );
  });

  await Promise.all(bulkOperations);

  return Lesson.find({moduleId, courseId, tenantId, isDeleted: false}).sort({order: 1});
};

const listLessons = async (tenantId, courseId, moduleId, userRole, userId) => {
  const moduleQuery = {_id: moduleId, courseId, isDeleted: false};
  if (userRole !== 'superadmin') {
    if (userRole !== 'student') {
      moduleQuery.tenantId = tenantId;
    }
  }
  const moduleObj = await Module.findOne(moduleQuery);
  if (!moduleObj) {
    throw new ApiError(404, 'Module not found.');
  }

  const lessonQuery = {moduleId, courseId, isDeleted: false};
  if (userRole !== 'superadmin') {
    if (userRole !== 'student') {
      lessonQuery.tenantId = tenantId;
    }
  }
  const lessons = await Lesson.find(lessonQuery).sort({order: 1});

  if (userRole === 'student') {
    const isEnrolled = await Enrolment.findOne({
      studentId: userId,
      courseId,
      status: {$in: ['active', 'completed']},
    });
    if (!isEnrolled) {
      return lessons.map((lesson) => {
        if (!lesson.isFreePreview) {
          const lessonObj = lesson.toObject();
          lessonObj.videoUrl = '';
          lessonObj.textContent = '';
          lessonObj.resources = [];
          return lessonObj;
        }
        return lesson;
      });
    }
  }

  return lessons;
};

module.exports = {
  createLesson,
  getLesson,
  listLessons,
  updateLesson,
  deleteLesson,
  reorderLessons,
};
