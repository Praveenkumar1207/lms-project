const ApiError = require('../utils/apiError');

/**
 * Enforces ownership boundary checks.
 * Compares the requesting user's ID with the resource's teacherId/authorId.
 * Super Admins and Tenant Admins (within their own tenant) are allowed to bypass.
 */
const requireOwnership = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }

  // Super Admins have platform-wide bypass
  if (req.user.role === 'superadmin') {
    return next();
  }

  if (!req.resource) {
    return next(new ApiError(500, 'Resource ownership context not found.'));
  }

  // Tenant Admins can manage any resource within their tenant
  if (
    req.user.role === 'tenantadmin' &&
    req.resource.tenantId &&
    req.resource.tenantId.toString() === req.user.tenantId
  ) {
    return next();
  }

  // Check if user is the teacher/author of the resource or a co-educator
  const owner =
    req.resource.teacherId ||
    req.resource.authorId ||
    req.resource.studentId;

  const resourceOwnerId =
    owner && owner._id ?
      owner._id.toString() :
      owner?.toString();

  const isCoEducator =
    Array.isArray(req.resource.educators) &&
    req.resource.educators.some((edu) => {
      const eduId = edu && edu._id ? edu._id.toString() : edu?.toString();
      return eduId === req.user.id;
    });

  if ((!resourceOwnerId || resourceOwnerId !== req.user.id) && !isCoEducator) {
    return next(new ApiError(403, 'Access Denied. You do not own this resource.'));
  }

  next();
};

module.exports = requireOwnership;
