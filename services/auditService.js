const {AuditLog} = require('../models');

/**
 * Record a security or administrative action in the system audit logs.
 * Failures to log will not interrupt the main request flow.
 */
const logAction = async ({
  tenantId = null,
  userId,
  userName,
  userRole,
  action,
  targetType,
  targetId = null,
  description,
  changes = null,
  req = null,
}) => {
  try {
    let ipAddress = '';
    let userAgent = '';
    if (req) {
      ipAddress = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
      userAgent = req.headers['user-agent'] || '';
    }

    await AuditLog.create({
      tenantId,
      userId,
      userName,
      userRole,
      action,
      targetType,
      targetId,
      description,
      changes,
      ipAddress,
      userAgent,
    });
  } catch (err) {
    console.error(`[AUDIT LOG ERROR] Failed to write audit log: ${err.message}`);
  }
};

/**
 * List audit logs with pagination and filters.
 * Scoped by tenantId unless the user is platform-wide superadmin.
 */
const listLogs = async (tenantId, filters = {}, page = 1, limit = 20, userRole) => {
  const query = {};
  if (userRole !== 'superadmin') {
    query.tenantId = tenantId;
  } else if (filters.tenantId) {
    query.tenantId = filters.tenantId;
  }

  if (filters.action) {
    query.action = filters.action;
  }
  if (filters.targetType) {
    query.targetType = filters.targetType;
  }
  if (filters.userId) {
    query.userId = filters.userId;
  }

  const skip = (page - 1) * limit;
  const total = await AuditLog.countDocuments(query);
  const logs = await AuditLog.find(query)
    .sort({createdAt: -1})
    .skip(skip)
    .limit(limit);

  return {
    logs,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

module.exports = {
  logAction,
  listLogs,
};
