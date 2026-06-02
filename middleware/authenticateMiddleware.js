const jwt = require('jsonwebtoken');
const ApiError = require('../utils/apiError');
const {JWT_ACCESS_SECRET} = require('../config');
const {User} = require('../models');
const {Tenant} = require('../models');

const authenticate = async (req, res, next) => {
  let token;

  // Check for Token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next(new ApiError(401, 'Access token is required. Please log in.'));
  }

  try {
    // Verify Access Token
    const decoded = jwt.verify(token, JWT_ACCESS_SECRET);

    // Fetch user from DB to confirm status
    const user = await User.findOne({_id: decoded.id || decoded.sub, isDeleted: false});
    if (!user) {
      return next(new ApiError(401, 'User account no longer exists.'));
    }

    if (!user.isActive) {
      return next(new ApiError(401, 'Your account has been suspended.'));
    }

    // Verify Tenant status if user is not superadmin
    if (user.role !== 'superadmin' && user.tenantId) {
      const tenant = await Tenant.findById(user.tenantId);
      if (!tenant) {
        return next(new ApiError(401, 'Tenant organization not found.'));
      }

      if (tenant.status === 'suspended') {
        return next(new ApiError(401, 'Your organization has been suspended. Access denied.'));
      }
    }

    // Attach user information to request
    req.user = {
      id: user._id.toString(),
      role: user.role,
      tenantId: user.tenantId ? user.tenantId.toString() : null,
    };

    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError(401, 'Access token expired. Please refresh your token.'));
    }
    return next(new ApiError(401, 'Invalid or corrupted access token.'));
  }
};

module.exports = authenticate;
