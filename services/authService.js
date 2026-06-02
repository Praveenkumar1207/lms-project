const {User} = require('../models');
const {Tenant} = require('../models');
const tokenService = require('./tokenService');
const ApiError = require('../utils/apiError');

/**
 * Register a new Student within a Tenant organization
 * @param {Object} data - Registration inputs { name, email, password, tenantSlug }
 * @returns {Promise<Object>} new tokens + user object
 */
const register = async (data) => {
  const {name, email, password, tenantSlug} = data;

  // 1. Resolve tenant from slug
  const tenant = await Tenant.findOne({slug: tenantSlug});
  if (!tenant) {
    throw new ApiError(404, `Organization '${tenantSlug}' not found.`);
  }

  if (tenant.status === 'suspended') {
    throw new ApiError(403, 'This organization is suspended. Signups are blocked.');
  }

  // 2. Verify if self-signup is allowed
  if (tenant.settings && tenant.settings.allowStudentSignup === false) {
    throw new ApiError(403, 'Self-registration is disabled for this organization.');
  }

  // 3. Ensure global uniqueness of email
  const existingUser = await User.findOne({email, isDeleted: false});
  if (existingUser) {
    throw new ApiError(409, 'Email is already registered. Please log in.');
  }

  // 4. Create Student (User model pre-save hashes the password)
  const newStudent = await User.create({
    name,
    email,
    passwordHash: password, // mapped to passwordHash in schema, triggers pre-save hash
    role: 'student',
    tenantId: tenant._id,
    isActive: true,
    isDeleted: false,
    signupOtp: null,
    signupOtpExpiresAt: null,
    forgotPasswordOtp: null,
    forgotPasswordOtpExpiresAt: null,
  });

  // 5. Generate authentication session
  const accessToken = tokenService.generateAccessToken(newStudent);
  const refreshToken = await tokenService.generateRefreshToken(newStudent);

  return {
    accessToken,
    refreshToken,
    user: {
      id: newStudent._id.toString(),
      name: newStudent.name,
      email: newStudent.email,
      role: newStudent.role,
      tenantId: newStudent.tenantId.toString(),
      avatarUrl: newStudent.avatarUrl,
    },
  };
};

/**
 * Authenticate credentials and establish login session
 * @param {string} email
 * @param {string} password
 * @returns {Promise<Object>} tokens + user object
 */
const login = async (email, password) => {
  // 1. Fetch user by email
  const user = await User.findOne({email, isDeleted: false}).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(401, 'Your account is suspended. Please contact support.');
  }

  // 2. Validate tenant status if not superadmin
  if (user.role !== 'superadmin' && user.tenantId) {
    const tenant = await Tenant.findById(user.tenantId);
    if (!tenant || tenant.status === 'suspended') {
      throw new ApiError(403, 'Your organization is suspended. Access denied.');
    }
  }

  // 3. Verify password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  // 4. Update last login
  user.lastLoginAt = new Date();
  await user.save({validateBeforeSave: false});

  // 5. Generate credentials
  const accessToken = tokenService.generateAccessToken(user);
  const refreshToken = await tokenService.generateRefreshToken(user);

  return {
    accessToken,
    refreshToken,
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

/**
 * Terminate a login session by revoking the refresh token
 * @param {string} refreshToken
 * @returns {Promise<void>}
 */
const logout = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token is required.');
  }
  await tokenService.revokeRefreshToken(refreshToken);
};

/**
 * Issue new access/refresh tokens using an active refresh token
 * @param {string} refreshToken
 * @returns {Promise<Object>} new tokens + user object
 */
const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token is required.');
  }
  return tokenService.rotateRefreshToken(refreshToken);
};

/**
 * Fetch detailed profile of authenticated user
 * @param {string} userId
 * @returns {Promise<Object>} user document (excl. passwordHash)
 */
const getMe = async (userId) => {
  const user = await User.findOne({_id: userId, isDeleted: false});
  if (!user || !user.isActive) {
    throw new ApiError(404, 'User not found or account is deactivated.');
  }
  return user;
};

/**
 * Update basic user profile metadata
 * @param {string} userId
 * @param {Object} data - profile updates { name, avatarUrl }
 * @returns {Promise<Object>} updated user
 */
const updateProfile = async (userId, data) => {
  const {name, avatarUrl} = data;
  const updates = {};

  if (name !== undefined) updates.name = name;
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

  const user = await User.findOneAndUpdate({_id: userId, isDeleted: false}, updates, {
    new: true,
    runValidators: true,
  });

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  return user;
};

/**
 * Change own password securely
 * @param {string} userId
 * @param {string} oldPassword
 * @param {string} newPassword
 * @returns {Promise<void>}
 */
const changePassword = async (userId, oldPassword, newPassword) => {
  const user = await User.findOne({_id: userId, isDeleted: false}).select('+passwordHash');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const isMatch = await user.comparePassword(oldPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Incorrect existing password.');
  }

  user.passwordHash = newPassword; // schema pre-save hook will encrypt this Automatically
  await user.save();
};

module.exports = {
  register,
  login,
  logout,
  refresh,
  getMe,
  updateProfile,
  changePassword,
};
