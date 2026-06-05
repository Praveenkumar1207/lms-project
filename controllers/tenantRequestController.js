const tenantRequestService = require('../services/tenantRequestService');
const auditService = require('../services/auditService');
const {User} = require('../models');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Public endpoint to submit a tenant creation request
 */
const createTenantRequest = asyncHandler(async (req, res) => {
  const newRequest = await tenantRequestService.createRequest(req.body);
  return ApiResponse.success(
    res,
    newRequest,
    'Organization request submitted successfully. It will be reviewed by the Super Admin.',
    201,
  );
});

/**
 * Super Admin endpoint to list all pending tenant requests
 */
const listPendingRequests = asyncHandler(async (req, res) => {
  const requests = await tenantRequestService.listPendingRequests();
  return ApiResponse.success(
    res,
    requests,
    'Pending organization requests retrieved successfully.',
  );
});

/**
 * Super Admin endpoint to resolve a tenant request (approve/reject)
 */
const resolveTenantRequest = asyncHandler(async (req, res) => {
  const {status} = req.body;
  const {requestId} = req.params;

  const resolvedRequest = await tenantRequestService.resolveRequest(requestId, status);

  // Log action
  const caller = await User.findById(req.user.id);
  await auditService.logAction({
    tenantId: null,
    userId: req.user.id,
    userName: caller ? caller.name : 'Super Admin',
    userRole: req.user.role,
    action: status === 'approved' ? 'TENANT_REQUEST_APPROVED' : 'TENANT_REQUEST_REJECTED',
    targetType: 'TenantRequest',
    targetId: requestId,
    description: `Tenant request for '${resolvedRequest.tenantName}' was ${status}.`,
    req,
  });

  return ApiResponse.success(
    res,
    resolvedRequest,
    `Organization request has been successfully ${status}.`,
  );
});

module.exports = {
  createTenantRequest,
  listPendingRequests,
  resolveTenantRequest,
};
