const userService = require('../../services/userService');
const {User} = require('../../models'); // standard User model queries
const ApiResponse = require('../../utils/apiResponse');
const ApiError = require('../../utils/apiError');
const asyncHandler = require('../../utils/asyncHandler');

/**
 * Handle request to create a Tenant Admin account (Super Admin only)
 */
const createTenantAdmin = asyncHandler(async (req, res) => {
  const {tenantId, name, email, password} = req.body;
  if (!tenantId || !name || !email || !password) {
    throw new ApiError(400, 'All fields (tenantId, name, email, password) are required.');
  }

  const newAdmin = await userService.createTenantAdmin(tenantId, {name, email, password});

  const userObj = {
    id: newAdmin._id.toString(),
    name: newAdmin.name,
    email: newAdmin.email,
    role: newAdmin.role,
    tenantId: newAdmin.tenantId.toString(),
  };

  return ApiResponse.success(
    res,
    userObj,
    'Tenant Admin account created successfully.',
    201,
  );
});

/**
 * Handle request to list all platform users (Super Admin only)
 */
const listPlatformUsers = asyncHandler(async (req, res) => {
  const {role, isActive, page, limit} = req.query;
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;

  // Cast isActive to boolean if provided
  let isActiveBool;
  if (isActive !== undefined) {
    isActiveBool = isActive === 'true';
  }

  const result = await userService.listPlatformUsers(role, isActiveBool, pageNum, limitNum);
  return ApiResponse.success(
    res,
    result,
    'Platform users list retrieved successfully.',
  );
});

/**
 * Handle request to view any user profile (Super Admin only)
 */
const getUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId).populate('tenantId', 'name slug');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }
  return ApiResponse.success(
    res,
    user,
    'User profile retrieved successfully.',
  );
});

/**
 * Handle request to toggle user status (Super Admin only)
 */
const toggleUserStatus = asyncHandler(async (req, res) => {
  const updatedUser = await userService.toggleUserStatus(req.params.userId);
  return ApiResponse.success(
    res,
    updatedUser,
    `User active status successfully set to '${updatedUser.isActive}'.`,
  );
});

/**
 * Handle request to retrieve user status (Super Admin only)
 */
const getUserStatus = asyncHandler(async (req, res) => {
  const statusData = await userService.getUserStatus(req.params.userId);
  return ApiResponse.success(
    res,
    statusData,
    'User status retrieved successfully.',
  );
});

/**
 * Handle password reset of any user account (Super Admin only)
 */
const resetPassword = asyncHandler(async (req, res) => {
  const {password} = req.body;
  if (!password || password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters.');
  }

  await userService.resetUserPassword(req.params.userId, password);
  return ApiResponse.success(
    res,
    null,
    'User password reset successfully.',
  );
});

module.exports = {
  createTenantAdmin,
  listPlatformUsers,
  getUser,
  getUserStatus,
  toggleUserStatus,
  resetPassword,
};
