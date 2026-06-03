const tenantService = require('../../services/tenantService');
const auditService = require('../../services/auditService');
const {User} = require('../../models');
const ApiResponse = require('../../utils/apiResponse');
const asyncHandler = require('../../utils/asyncHandler');

/**
 * Handle request to create a Tenant (Super Admin only)
 */
const createTenant = asyncHandler(async (req, res) => {
  const newTenant = await tenantService.createTenant(req.body);

  // Log action
  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: null,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: 'TENANT_CREATE',
    targetType: 'Tenant',
    targetId: newTenant._id,
    description: `Tenant organization '${newTenant.name}' created.`,
    req,
  });

  return ApiResponse.success(
    res,
    newTenant,
    'Tenant organization created successfully.',
    201,
  );
});

/**
 * Handle request to list all Tenants (Super Admin only)
 */
const listTenants = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;

  const result = await tenantService.listTenants(page, limit);
  return ApiResponse.success(
    res,
    result,
    'Tenants list retrieved successfully.',
  );
});

/**
 * Handle request to retrieve a single Tenant by ID (Super Admin only)
 */
const getTenant = asyncHandler(async (req, res) => {
  const tenant = await tenantService.getTenant(req.params.tenantId);
  return ApiResponse.success(
    res,
    tenant,
    'Tenant details retrieved successfully.',
  );
});

/**
 * Handle request to retrieve only tenant status (Super Admin only)
 */
const getTenantStatus = asyncHandler(async (req, res) => {
  const statusData = await tenantService.getTenantStatus(req.params.tenantId);
  return ApiResponse.success(
    res,
    statusData,
    'Tenant status retrieved successfully.',
  );
});

/**
 * Handle request to update Tenant metadata (Super Admin only)
 */
const updateTenant = asyncHandler(async (req, res) => {
  const updatedTenant = await tenantService.updateTenant(req.params.tenantId, req.body);

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: req.params.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: 'TENANT_UPDATE',
    targetType: 'Tenant',
    targetId: req.params.tenantId,
    description: `Tenant organization '${updatedTenant.name}' metadata updated.`,
    changes: {after: req.body},
    req,
  });

  return ApiResponse.success(
    res,
    updatedTenant,
    'Tenant details updated successfully.',
  );
});

/**
 * Handle request to activate or suspend a Tenant (Super Admin only)
 */
const setTenantStatus = asyncHandler(async (req, res) => {
  const {status} = req.body;
  const tenant = await tenantService.setTenantStatus(req.params.tenantId, status);

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: req.params.tenantId,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: status === 'active' ? 'TENANT_ACTIVATED' : 'TENANT_SUSPENDED',
    targetType: 'Tenant',
    targetId: req.params.tenantId,
    description: `Tenant organization '${tenant.name}' has been ${
      status === 'active' ? 'activated' : 'suspended'
    }.`,
    req,
  });

  return ApiResponse.success(
    res,
    tenant,
    `Tenant organization has been successfully ${status === 'active' ? 'activated' : 'suspended'}.`,
  );
});

/**
 * Handle request to delete a Tenant (Super Admin only)
 */
const deleteTenant = asyncHandler(async (req, res) => {
  const tenant = await tenantService.getTenant(req.params.tenantId);
  await tenantService.deleteTenant(req.params.tenantId);

  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: null,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: 'TENANT_DELETE',
    targetType: 'Tenant',
    targetId: req.params.tenantId,
    description: `Tenant organization '${tenant.name}' and all associated data deleted.`,
    req,
  });

  return ApiResponse.success(
    res,
    null,
    'Tenant organization and all associated data deleted successfully.',
    200,
  );
});

module.exports = {
  createTenant,
  listTenants,
  getTenant,
  getTenantStatus,
  updateTenant,
  setTenantStatus,
  deleteTenant,
};
