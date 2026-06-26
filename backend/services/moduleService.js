const {Module} = require('../models');
const {Course} = require('../models');
const ApiError = require('../utils/apiError');

const createModule = async (tenantId, courseId, data) => {
  const {title, description, order} = data;

  // Verify course exists
  const course = await Course.findOne({_id: courseId, tenantId, isDeleted: false});
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  // Determine order if not provided
  let finalOrder = order;
  if (finalOrder === undefined) {
    const lastModule = await Module.findOne({courseId, isDeleted: false}).sort({order: -1});
    finalOrder = lastModule ? lastModule.order + 1 : 1;
  }

  const moduleObj = await Module.create({
    tenantId,
    courseId,
    title,
    description: description || '',
    order: finalOrder,
  });

  return moduleObj;
};

const listModules = async (tenantId, courseId, userRole) => {
  // Ensure course exists
  const courseQuery = {_id: courseId, isDeleted: false};
  if (userRole !== 'superadmin' && userRole !== 'student') {
    courseQuery.$or = [
      {tenantId},
      {saleScope: 'platform'},
    ];
  }
  const course = await Course.findOne(courseQuery);
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  const moduleQuery = {courseId, isDeleted: false};
  if (userRole !== 'superadmin') {
    if (userRole !== 'student') {
      moduleQuery.tenantId = tenantId;
    }
  }
  return Module.find(moduleQuery).sort({order: 1});
};

const updateModule = async (tenantId, courseId, moduleId, data) => {
  const {title, description, order} = data;
  const updates = {};

  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (order !== undefined) updates.order = order;

  const moduleObj = await Module.findOneAndUpdate(
    {_id: moduleId, courseId, tenantId, isDeleted: false},
    updates,
    {new: true, runValidators: true},
  );

  if (!moduleObj) {
    throw new ApiError(404, 'Module not found.');
  }

  return moduleObj;
};

const deleteModule = async (tenantId, courseId, moduleId) => {
  const moduleObj = await Module.findOneAndUpdate(
    {_id: moduleId, courseId, tenantId, isDeleted: false},
    {isDeleted: true},
    {new: true},
  );

  if (!moduleObj) {
    throw new ApiError(404, 'Module not found.');
  }

  // Adjust totalLessons on course if we are removing lessons in this module
  const {Lesson} = require('../models'); // lazy import
  const lessonCount = await Lesson.countDocuments({moduleId, isDeleted: false});
  if (lessonCount > 0) {
    await Lesson.updateMany({moduleId}, {isDeleted: true});
    await Course.findOneAndUpdate(
      {_id: courseId, tenantId},
      {$inc: {totalLessons: -lessonCount}},
    );
  }

  return moduleObj;
};

const reorderModules = async (tenantId, courseId, orderedModuleIds) => {
  // Verify course
  const course = await Course.findOne({_id: courseId, tenantId, isDeleted: false});
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  // Bulk update order in parallel/series
  const bulkOperations = orderedModuleIds.map((moduleId, index) => {
    return Module.updateOne(
      {_id: moduleId, courseId, tenantId, isDeleted: false},
      {order: index + 1},
    );
  });

  await Promise.all(bulkOperations);

  return Module.find({courseId, tenantId, isDeleted: false}).sort({order: 1});
};

module.exports = {
  createModule,
  listModules,
  updateModule,
  deleteModule,
  reorderModules,
};
