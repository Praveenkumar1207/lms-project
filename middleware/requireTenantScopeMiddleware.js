const ApiError = require('../utils/apiError');

/**
 * Enforces strict multi-tenant boundary checks.
 * Compares the user's tenantId with the resource's tenantId.
 * Super Admins are allowed platform-wide bypass.
 */
const requireTenantScope = (req, res, next) => {
  if (!req.user) {
    return next(new ApiError(401, 'Authentication required.'));
  }

  // Super Admin bypasses all tenant isolation filters
  if (req.user.role === 'superadmin') {
    return next();
  }

  const userTenantId = req.user.tenantId;

  if (!userTenantId) {
    return next(new ApiError(403, 'Access Denied. User does not belong to any tenant.'));
  }

  // 1. If resource is already loaded onto the request object
  if (req.resource) {
    const resourceTenantId = req.resource.tenantId ?
      req.resource.tenantId.toString() :
      null;

    if (resourceTenantId !== userTenantId) {
      return next(new ApiError(403, 'Access Denied. Cross-tenant resource request blocked.'));
    }
  }

  // 2. Fallback check: if tenantId is passed explicitly in request body
  if (req.body && req.body.tenantId) {
    if (req.body.tenantId.toString() !== userTenantId) {
      // eslint-disable-next-line
      return next(new ApiError(403, 'Access Denied. Cannot create/modify resources for a different tenant.'));
    }
  }

  // 3. Fallback check: if tenantId is passed explicitly in request query
  if (req.query && req.query.tenantId) {
    if (req.query.tenantId.toString() !== userTenantId) {
      return next(new ApiError(403, 'Access Denied. Query scope parameter mismatch.'));
    }
  }

  next();
};

module.exports = requireTenantScope;
