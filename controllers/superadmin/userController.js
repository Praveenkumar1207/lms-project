const userService = require('../../services/userService');
const {User} = require('../../models'); // standard User model queries
const ApiResponse = require('../../utils/apiResponse');
const ApiError = require('../../utils/apiError');
const asyncHandler = require('../../utils/asyncHandler');
const auditService = require('../../services/auditService');


/**
 * Handle request to create a Tenant Admin account (Super Admin only)
 */
const createTenantAdmin = asyncHandler(async (req, res) => {
  const {tenantId, name, email, password} = req.body;
  if (!tenantId || !name || !email || !password) {
    throw new ApiError(400, 'All fields (tenantId, name, email, password) are required.');
  }

  const newAdmin = await userService.createTenantAdmin(tenantId, {name, email, password});

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: newAdmin.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: 'USER_CREATE',
    targetType: 'User',
    targetId: newAdmin._id,
    description: `Tenant Admin '${newAdmin.name}' created.`,
    req,
  });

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

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: updatedUser.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: 'USER_STATUS_TOGGLE',
    targetType: 'User',
    targetId: updatedUser._id,
    description: `User '${updatedUser.name}' status set to ${
      updatedUser.isActive ? 'active' : 'inactive'
    }.`,
    req,
  });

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
  const targetUser = await User.findById(req.params.userId);
  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: targetUser ? targetUser.tenantId : null,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: 'USER_PASSWORD_RESET',
    targetType: 'User',
    targetId: req.params.userId,
    description: `Password reset for user '${
      targetUser ? targetUser.name : req.params.userId
    }' by Super Admin.`,
    req,
  });

  return ApiResponse.success(
    res,
    null,
    'User password reset successfully.',
  );
});

/**
 * Handle request to update user details and organisation context
 */
const updateUser = asyncHandler(async (req, res) => {
  const oldUser = await User.findById(req.params.userId).lean();
  const updatedUser = await userService.updateUser(req.params.userId, req.body);

  const caller = await User.findById(req.user.id);
  const beforeData = oldUser ? {
    name: oldUser.name,
    email: oldUser.email,
    role: oldUser.role,
    tenantId: oldUser.tenantId,
  } : null;
  const afterData = {
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    tenantId: updatedUser.tenantId,
  };

  await auditService.logAction({
    tenantId: updatedUser.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: 'USER_UPDATE',
    targetType: 'User',
    targetId: updatedUser._id,
    description: `User details updated for '${updatedUser.name}'.`,
    changes: {
      before: beforeData,
      after: afterData,
    },
    req,
  });

  return ApiResponse.success(
    res,
    updatedUser,
    'User profile updated successfully.',
  );
});

module.exports = {
  createTenantAdmin,
  listPlatformUsers,
  getUser,
  getUserStatus,
  toggleUserStatus,
  resetPassword,
  updateUser,
};
