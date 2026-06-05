const {TenantRequest, Tenant} = require('../models');
const tenantService = require('./tenantService');
const userService = require('./userService');
const ApiError = require('../utils/apiError');
const generateSlug = require('../utils/generateSlug');

/**
 * Create a new tenant request
 * @param {Object} data - request details
 * @returns {Promise<Object>} Created request
 */
const createRequest = async (data) => {
  const {tenantName, adminName, adminEmail, adminPassword} = data;

  if (!tenantName) {
    throw new ApiError(400, 'Organization name is required.');
  }

  // Generate slug automatically
  const slug = generateSlug(tenantName);

  // Check if organization name or slug is already active
  const existingTenant = await Tenant.findOne({
    $or: [{name: tenantName}, {slug}],
  });
  if (existingTenant) {
    throw new ApiError(400, 'An organization with this name or slug already exists.');
  }

  // Check if already exists as a pending request
  const existingRequest = await TenantRequest.findOne({
    $or: [{tenantName}, {tenantSlug: slug}],
    status: 'pending',
  });
  if (existingRequest) {
    throw new ApiError(400, 'A pending request for this organization already exists.');
  }

  const request = await TenantRequest.create({
    tenantName,
    tenantSlug: slug,
    adminName,
    adminEmail,
    adminPassword,
    status: 'pending',
  });

  return request;
};

/**
 * List all pending tenant requests
 * @returns {Promise<Array>} List of requests
 */
const listPendingRequests = async () => {
  return await TenantRequest.find({status: 'pending'}).sort({createdAt: -1});
};

/**
 * Resolve a tenant request (approve or reject)
 * @param {string} requestId
 * @param {string} status - 'approved' or 'rejected'
 * @returns {Promise<Object>} Resolved request
 */
const resolveRequest = async (requestId, status) => {
  const request = await TenantRequest.findById(requestId);
  if (!request) {
    throw new ApiError(404, 'Tenant request not found.');
  }

  if (request.status !== 'pending') {
    throw new ApiError(400, 'Tenant request is already resolved.');
  }

  if (status === 'approved') {
    // 1. Create the tenant organization
    const tenant = await tenantService.createTenant({
      name: request.tenantName,
      primaryContact: request.adminEmail,
    });

    // 2. Create the tenant admin user
    await userService.createTenantAdmin(tenant._id, {
      name: request.adminName,
      email: request.adminEmail,
      password: request.adminPassword,
    });

    request.status = 'approved';
  } else if (status === 'rejected') {
    request.status = 'rejected';
  }

  await request.save();
  return request;
};

module.exports = {
  createRequest,
  listPendingRequests,
  resolveRequest,
};
