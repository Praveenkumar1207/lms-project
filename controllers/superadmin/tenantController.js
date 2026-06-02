const tenantService = require('../../services/tenantService');
const ApiResponse = require('../../utils/apiResponse');
const asyncHandler = require('../../utils/asyncHandler');

/**
 * Handle request to create a Tenant (Super Admin only)
 */
const createTenant = asyncHandler(async (req, res) => {
  const newTenant = await tenantService.createTenant(req.body);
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
  await tenantService.deleteTenant(req.params.tenantId);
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
