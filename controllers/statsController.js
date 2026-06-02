const statsService = require('../services/statsService');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Retrieves dashboard metrics dynamically routed based on user role
 */
const getStats = asyncHandler(async (req, res) => {
  const {role, id: userId, tenantId} = req.user;

  let statsData;

  if (role === 'superadmin') {
    statsData = await statsService.getSuperAdminStats();
  } else if (role === 'tenantadmin') {
    statsData = await statsService.getTenantAdminStats(tenantId);
  } else if (role === 'teacher') {
    statsData = await statsService.getTeacherStats(userId, tenantId);
  } else if (role === 'student') {
    statsData = await statsService.getStudentStats(userId, tenantId);
  } else {
    throw new ApiError(400, 'Invalid user role context for stats query.');
  }

  // eslint-disable-next-line
  return ApiResponse.success(res, statsData, 'Dashboard statistics metrics retrieved successfully.');
});

module.exports = {
  getStats,
};
