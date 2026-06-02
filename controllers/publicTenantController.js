const tenantService = require('../services/tenantService');
const userService = require('../services/userService');
const tokenService = require('../services/tokenService');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Public registration endpoint allowing freelancers to create a tenant and tenant-admin account.
 * Expected body: { tenant: { name, primaryContact, plan }, admin: { name, email, password } }
 */
const registerTenant = asyncHandler(async (req, res) => {
  const {tenant: tenantData, admin: adminData} = req.body;
  if (!tenantData || !adminData) {
    throw new ApiError(400, 'Both tenant and admin data are required.');
  }

  // Create tenant
  const tenant = await tenantService.createTenant(tenantData);

  // Create tenant admin user
  const newAdmin = await userService.createTenantAdmin(tenant._id, {
    name: adminData.name,
    email: adminData.email,
    password: adminData.password,
  });

  // Generate tokens for the new admin
  const accessToken = tokenService.generateAccessToken(newAdmin);
  const refreshToken = await tokenService.generateRefreshToken(newAdmin);

  // eslint-disable-next-line
  return ApiResponse.success(res, {accessToken, refreshToken, tenantId: tenant._id, userId: newAdmin._id}, 'Tenant and admin registered successfully.', 201);
});

/**
 * Public endpoint to fetch active tenants for registration dropdown.
 */
const getPublicTenants = asyncHandler(async (req, res) => {
  const {Tenant} = require('../models');
  const tenants = await Tenant.find({ status: 'active' }).select('name slug -_id');
  return ApiResponse.success(res, tenants, 'Active tenants retrieved successfully.', 200);
});

module.exports = {
  registerTenant,
  getPublicTenants,
};
