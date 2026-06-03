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

const getSystemHealth = asyncHandler(async (req, res) => {
  const mongoose = require('mongoose');
  const {User} = require('../models');

  const dbStatus = mongoose.connection.readyState === 1 ? 'healthy' : 'unhealthy';
  const userCount = await User.countDocuments();

  const seconds = process.uptime();
  const days = Math.floor(seconds / (3600*24));
  const hours = Math.floor((seconds % (3600*24)) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const uptime = `${days}d ${hours}h ${minutes}m`;

  const health = {
    database: {
      status: dbStatus,
      users: userCount,
    },
    server: {
      uptime,
    },
  };

  return ApiResponse.success(res, health, 'System health retrieved successfully.');
});

module.exports = {
  getStats,
  getSystemHealth,
};
