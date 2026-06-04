const moduleService = require('../services/moduleService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Create a new module inside a course
 */
const createModule = asyncHandler(async (req, res) => {
  const moduleObj = await moduleService.createModule(
    req.user.tenantId,
    req.params.courseId,
    req.body,
  );
  return ApiResponse.success(res, moduleObj, 'Course module created successfully.', 201);
});

/**
 * List all modules of a course
 */
const listModules = asyncHandler(async (req, res) => {
  const modules = await moduleService.listModules(
    req.user.tenantId,
    req.params.courseId,
    req.user.role,
  );
  return ApiResponse.success(res, modules, 'Course modules retrieved successfully.');
});

/**
 * Update an existing module
 */
const updateModule = asyncHandler(async (req, res) => {
  const moduleObj = await moduleService.updateModule(
    req.user.tenantId,
    req.params.courseId,
    req.params.moduleId,
    req.body,
  );
  return ApiResponse.success(res, moduleObj, 'Module updated successfully.');
});

/**
 * Soft delete a module
 */
const deleteModule = asyncHandler(async (req, res) => {
  await moduleService.deleteModule(
    req.user.tenantId,
    req.params.courseId,
    req.params.moduleId,
  );
  return ApiResponse.success(res, null, 'Module deleted successfully.');
});

/**
 * Bulk reorder modules in a course
 */
const reorderModules = asyncHandler(async (req, res) => {
  const modules = await moduleService.reorderModules(
    req.user.tenantId,
    req.params.courseId,
    req.body.order,
  );
  return ApiResponse.success(res, modules, 'Modules reordered successfully.');
});

module.exports = {
  createModule,
  listModules,
  updateModule,
  deleteModule,
  reorderModules,
};
