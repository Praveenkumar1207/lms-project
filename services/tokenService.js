const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const ApiError = require('../utils/apiError');
const {RefreshToken} = require('../models');
const {
  JWT_ACCESS_SECRET,
  JWT_REFRESH_SECRET,
  JWT_ACCESS_EXPIRES_IN,
  JWT_REFRESH_EXPIRES_IN,
} = require('../config');

/**
 * Utility function to compute SHA-256 hash of a string
 * @param {string} text
 * @returns {string} hex hash
 */
const hashToken = (text) => {
  return crypto.createHash('sha256').update(text).digest('hex');
};

/**
 * Generate Access Token (JWT)
 * @param {Object} user - User model object
 * @returns {string} access token
 */
const generateAccessToken = (user) => {
  const payload = {
    sub: user._id.toString(),
    id: user._id.toString(),
    role: user.role,
    tenantId: user.tenantId ? user.tenantId.toString() : null,
  };

  return jwt.sign(payload, JWT_ACCESS_SECRET, {
    expiresIn: JWT_ACCESS_EXPIRES_IN,
  });
};

/**
 * Generate Refresh Token (JWT + Hashed DB entry)
 * @param {Object} user - User model object
 * @returns {Promise<string>} raw refresh token
 */
const generateRefreshToken = async (user) => {
  const payload = {
    sub: user._id.toString(),
    id: user._id.toString(),
    role: user.role,
    tenantId: user.tenantId ? user.tenantId.toString() : null,
  };

  const rawToken = jwt.sign(payload, JWT_REFRESH_SECRET, {
    expiresIn: JWT_REFRESH_EXPIRES_IN,
  });

  const hashedToken = hashToken(rawToken);

  // Expiration calculation matching JWT expiry
  const decoded = jwt.decode(rawToken);
  const expiresAt = new Date(decoded.exp * 1000);

  // Save hashed version to DB
  await RefreshToken.create({
    userId: user._id,
    token: hashedToken,
    expiresAt,
    isRevoked: false,
  });

  return rawToken;
};

/**
 * Verify Access Token (JWT)
 * @param {string} token
 * @returns {Object} payload
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, JWT_ACCESS_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Access token expired.');
    }
    throw new ApiError(401, 'Invalid access token.');
  }
};

/**
 * Revoke Refresh Token (delete DB record)
 * @param {string} rawToken
 * @returns {Promise<void>}
 */
const revokeRefreshToken = async (rawToken) => {
  const hashedToken = hashToken(rawToken);
  await RefreshToken.deleteOne({token: hashedToken});
};

/**
 * Rotate Refresh Token
 * Verifies old token, deletes from DB, and issues new access/refresh token pair
 * @param {string} oldRawToken
 * @returns {Promise<Object>} { accessToken, refreshToken, user }
 */
const rotateRefreshToken = async (oldRawToken) => {
  const hashedOldToken = hashToken(oldRawToken);

  // 1. Verify old token signature and expiration
  let decoded;
  try {
    decoded = jwt.verify(oldRawToken, JWT_REFRESH_SECRET);
  // eslint-disable-next-line
  } catch (error) {
    // Attempt cleanup if expired
    await RefreshToken.deleteOne({token: hashedOldToken});
    throw new ApiError(401, 'Invalid or expired refresh token. Please log in again.');
  }

  // 2. Query DB to check if refresh token exists and is active
  const tokenDoc = await RefreshToken.findOne({token: hashedOldToken});
  if (!tokenDoc || tokenDoc.isRevoked) {
    // SECURITY ALARM: If token is revoked or missing but signature is valid,
    // it could indicate reuse/theft. Revoke ALL tokens for the user to be safe.
    if (decoded && (decoded.id || decoded.sub)) {
      await RefreshToken.deleteMany({userId: decoded.id || decoded.sub});
    }
    throw new ApiError(401, 'Token reuse detected or revoked token. Logged out everywhere.');
  }

  // 3. Delete the used refresh token from DB (one-time use rotation)
  await RefreshToken.deleteOne({_id: tokenDoc._id});

  // 4. Generate new pair
  const {User} = require('../models'); // lazy import to avoid circular dependency
  const user = await User.findById(decoded.id || decoded.sub);
  if (!user || !user.isActive) {
    throw new ApiError(401, 'User account associated with this token is suspended or deleted.');
  }

  const accessToken = generateAccessToken(user);
  const newRefreshToken = await generateRefreshToken(user);

  return {
    accessToken,
    refreshToken: newRefreshToken,
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      tenantId: user.tenantId ? user.tenantId.toString() : null,
      avatarUrl: user.avatarUrl,
    },
  };
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  revokeRefreshToken,
  rotateRefreshToken,
};
