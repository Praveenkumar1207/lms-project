const courseService = require('../services/courseService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Create a new category (Tenant Admin only)
 */
const createCategory = asyncHandler(async (req, res) => {
  const category = await courseService.createCategory(req.user.tenantId, req.body);
  return ApiResponse.success(res, category, 'Course category created successfully.', 201);
});

/**
 * List all categories in the tenant
 */
const listCategories = asyncHandler(async (req, res) => {
  const categories = await courseService.listCategories(req.user.tenantId);
  return ApiResponse.success(res, categories, 'Categories retrieved successfully.');
});

/**
 * Update a category (Tenant Admin only)
 */
const updateCategory = asyncHandler(async (req, res) => {
  const category = await courseService.updateCategory(
    req.user.tenantId,
    req.params.categoryId,
    req.body,
  );
  return ApiResponse.success(res, category, 'Category updated successfully.');
});

/**
 * Delete a category (Tenant Admin only)
 */
const deleteCategory = asyncHandler(async (req, res) => {
  await courseService.deleteCategory(req.user.tenantId, req.params.categoryId);
  return ApiResponse.success(res, null, 'Category deleted successfully.');
});

module.exports = {
  createCategory,
  listCategories,
  updateCategory,
  deleteCategory,
};
