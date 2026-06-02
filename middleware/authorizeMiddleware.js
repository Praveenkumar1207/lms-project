const ApiError = require('../utils/apiError');

/**
 * Restricts route access to specified user roles
 * @param  {...string} roles - List of allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new ApiError(
          403,
          `Access Denied. Role '${req.user.role}' is not authorized to access this resource.`,
        ),
      );
    }

    next();
  };
};

module.exports = authorize;
