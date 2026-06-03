const tenantService = require('../services/tenantService');
const userService = require('../services/userService');
const auditService = require('../services/auditService');
const {User} = require('../models');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

// ==========================================
// TENANT PROFILE & SETTINGS
// ==========================================

/**
 * Get own tenant profile
 */
const getTenantProfile = asyncHandler(async (req, res) => {
  const tenant = await tenantService.getTenant(req.user.tenantId);
  return ApiResponse.success(res, tenant, 'Tenant profile retrieved successfully.');
});

/**
 * Update own tenant profile
 */
const updateTenantProfile = asyncHandler(async (req, res) => {
  // Restrict what a tenant admin can update
  const {name, primaryContact, logoUrl} = req.body;
  // eslint-disable-next-line
  const updatedTenant = await tenantService.updateTenant(req.user.tenantId, {name, primaryContact, logoUrl});

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: req.user.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Tenant Admin',
    userRole: req.user.role,
    action: 'SETTINGS_UPDATE',
    targetType: 'Tenant',
    targetId: req.user.tenantId,
    description: 'Updated tenant organization profile (name, logo, or primary contact).',
    changes: {after: {name, primaryContact, logoUrl}},
    req,
  });

  return ApiResponse.success(res, updatedTenant, 'Tenant profile updated successfully.');
});

/**
 * Get own tenant settings
 */
const getTenantSettings = asyncHandler(async (req, res) => {
  const tenant = await tenantService.getTenant(req.user.tenantId);
  return ApiResponse.success(res, tenant.settings, 'Tenant settings retrieved successfully.');
});

/**
 * Update own tenant settings
 */
const updateTenantSettings = asyncHandler(async (req, res) => {
  const {allowSelfEnrolment, allowStudentSignup} = req.body;
  const updatedTenant = await tenantService.updateTenant(req.user.tenantId, {
    settings: {allowSelfEnrolment, allowStudentSignup},
  });

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: req.user.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Tenant Admin',
    userRole: req.user.role,
    action: 'SETTINGS_UPDATE',
    targetType: 'Tenant',
    targetId: req.user.tenantId,
    description: 'Updated tenant settings (allowSelfEnrolment or allowStudentSignup).',
    changes: {after: {allowSelfEnrolment, allowStudentSignup}},
    req,
  });

  return ApiResponse.success(res, updatedTenant.settings, 'Tenant settings updated successfully.');
});

// ==========================================
// USER MANAGEMENT
// ==========================================

/**
 * List all users in tenant (paginated, with role filter)
 */
const listTenantUsers = asyncHandler(async (req, res) => {
  const {role, page, limit} = req.query;
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;

  const result = await userService.listTenantUsers(req.user.tenantId, role, pageNum, limitNum);
  return ApiResponse.success(res, result, 'Organization users retrieved successfully.');
});

/**
 * Create a Teacher user
 */
const createTeacher = asyncHandler(async (req, res) => {
  const newTeacher = await userService.createTeacher(req.user.tenantId, req.body);

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: req.user.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Tenant Admin',
    userRole: req.user.role,
    action: 'USER_CREATE',
    targetType: 'User',
    targetId: newTeacher._id,
    description: `Created teacher account: ${newTeacher.name} (${newTeacher.email}).`,
    req,
  });

  const responseData = {
    id: newTeacher._id,
    name: newTeacher.name,
    email: newTeacher.email,
    role: newTeacher.role,
    tenantId: newTeacher.tenantId,
  };

  return ApiResponse.success(res, responseData, 'Teacher account created successfully.', 201);
});

/**
 * Create a Student user
 */
const createStudent = asyncHandler(async (req, res) => {
  const newStudent = await userService.createStudent(req.user.tenantId, req.body);

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: req.user.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Tenant Admin',
    userRole: req.user.role,
    action: 'USER_CREATE',
    targetType: 'User',
    targetId: newStudent._id,
    description: `Created student account: ${newStudent.name} (${newStudent.email}).`,
    req,
  });

  const responseData = {
    id: newStudent._id,
    name: newStudent.name,
    email: newStudent.email,
    role: newStudent.role,
    tenantId: newStudent.tenantId,
  };

  return ApiResponse.success(res, responseData, 'Student account created successfully.', 201);
});

/**
 * Get detail of a user in tenant
 */
const getTenantUser = asyncHandler(async (req, res) => {
  const user = await userService.getTenantUser(req.user.tenantId, req.params.userId);
  return ApiResponse.success(res, user, 'User details retrieved successfully.');
});

/**
 * Activate or deactivate a user in tenant
 */
const toggleTenantUserStatus = asyncHandler(async (req, res) => {
  const user = await userService.toggleUserStatus(req.params.userId, req.user.tenantId);

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: req.user.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Tenant Admin',
    userRole: req.user.role,
    action: 'USER_STATUS_TOGGLE',
    targetType: 'User',
    targetId: req.params.userId,
    description: `Toggled active status for user ${user.name} to ${user.isActive}.`,
    req,
  });

  return ApiResponse.success(res, user, `User active status set to '${user.isActive}'.`);
});

/**
 * Reset user password in tenant
 */
const resetTenantUserPassword = asyncHandler(async (req, res) => {
  const {password} = req.body;
  if (!password || password.length < 8) {
    throw new ApiError(400, 'Password must be at least 8 characters.');
  }

  await userService.resetUserPassword(req.params.userId, password, req.user.tenantId);
  return ApiResponse.success(res, null, 'User password reset successfully.');
});

module.exports = {
  getTenantProfile,
  updateTenantProfile,
  getTenantSettings,
  updateTenantSettings,
  listTenantUsers,
  createTeacher,
  createStudent,
  getTenantUser,
  toggleTenantUserStatus,
  resetTenantUserPassword,
};
