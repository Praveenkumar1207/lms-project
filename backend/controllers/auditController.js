const auditService = require('../services/auditService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getPlatformAuditLogs = asyncHandler(async (req, res) => {
  const {action, targetType, userId, tenantId, page, limit} = req.query;
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;

  const result = await auditService.listLogs(
    null,
    {action, targetType, userId, tenantId},
    pageNum,
    limitNum,
    req.user.role,
  );

  return ApiResponse.success(res, result, 'Platform audit logs retrieved successfully.');
});

const getTenantAuditLogs = asyncHandler(async (req, res) => {
  const {action, targetType, userId, page, limit} = req.query;
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;

  const result = await auditService.listLogs(
    req.user.tenantId,
    {action, targetType, userId},
    pageNum,
    limitNum,
    req.user.role,
  );

  return ApiResponse.success(res, result, 'Tenant audit logs retrieved successfully.');
});

module.exports = {
  getPlatformAuditLogs,
  getTenantAuditLogs,
};
