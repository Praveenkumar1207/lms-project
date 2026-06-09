const {User} = require('../models');
const {Tenant} = require('../models');
const tokenService = require('./tokenService');
const ApiError = require('../utils/apiError');
const {OAuth2Client} = require('google-auth-library');
const crypto = require('crypto');
const {GOOGLE_CLIENT_ID} = require('../config');
const emailService = require('./emailService');

const client = new OAuth2Client(GOOGLE_CLIENT_ID);

const verifyGoogleIdToken = async (token) => {
  const isMock = (!GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID === 'your_google_client_id') &&
    token.startsWith('mock_');
  if (isMock) {
    try {
      const parts = token.split('_');
      return {
        email: parts[1] || 'mockuser@example.com',
        name: parts[2] || 'Mock User',
        picture: '',
        sub: parts[3] || 'mock_google_id_12345',
        email_verified: true,
      };
    } catch (err) {
      throw new ApiError(401, `Failed to parse mock Google ID token: ${err.message}`);
    }
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: GOOGLE_CLIENT_ID,
    });
    return ticket.getPayload();
  } catch (error) {
    throw new ApiError(401, `Google token verification failed: ${error.message}`);
  }
};

// Register a new Student within a Tenant organization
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
      tenantName: tenant.name,
      avatarUrl: newStudent.avatarUrl,
    },
  };
};

// Authenticate credentials and establish login session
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
  let tenantName = null;
  if (user.role !== 'superadmin' && user.tenantId) {
    const tenant = await Tenant.findById(user.tenantId);
    if (!tenant || tenant.status === 'suspended') {
      throw new ApiError(403, 'Your organization is suspended. Access denied.');
    }
    tenantName = tenant.name;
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
      tenantName,
      avatarUrl: user.avatarUrl,
    },
  };
};

// Terminate a login session by revoking the refresh token
const logout = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token is required.');
  }
  await tokenService.revokeRefreshToken(refreshToken);
};

// Issue new access/refresh tokens using an active refresh token
const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(400, 'Refresh token is required.');
  }
  return tokenService.rotateRefreshToken(refreshToken);
};

// Fetch detailed profile of authenticated user
const getMe = async (userId) => {
  const user = await User.findOne({_id: userId, isDeleted: false}).populate('tenantId');
  if (!user || !user.isActive) {
    throw new ApiError(404, 'User not found or account is deactivated.');
  }
  return user;
};

// Update basic user profile metadata
const updateProfile = async (userId, data) => {
  const {name, avatarUrl} = data;
  const updates = {};

  if (name !== undefined) updates.name = name;
  if (avatarUrl !== undefined) updates.avatarUrl = avatarUrl;

  const user = await User.findOneAndUpdate({_id: userId, isDeleted: false}, updates, {
    new: true,
    runValidators: true,
  }).populate('tenantId');

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  return user;
};

// Change own password securely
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

const googleLogin = async (idToken, tenantSlug) => {
  const payload = await verifyGoogleIdToken(idToken);
  if (!payload || !payload.email) {
    throw new ApiError(400, 'Invalid Google ID Token payload.');
  }

  const {email, name, picture, sub} = payload;

  let tenantName = null;
  let user = await User.findOne({email, isDeleted: false});

  if (user) {
    if (!user.isActive) {
      throw new ApiError(401, 'Your account is suspended. Please contact support.');
    }

    if (user.role !== 'superadmin' && user.tenantId) {
      const tenant = await Tenant.findById(user.tenantId);
      if (!tenant || tenant.status === 'suspended') {
        throw new ApiError(403, 'Your organization is suspended. Access denied.');
      }
      tenantName = tenant.name;
    }

    let modified = false;
    if (!user.googleId) {
      user.googleId = sub;
      modified = true;
    }
    if (picture && !user.avatarUrl) {
      user.avatarUrl = picture;
      modified = true;
    }
    if (modified) {
      await user.save({validateBeforeSave: false});
    }
  } else {
    if (!tenantSlug) {
      throw new ApiError(
        400,
        'Account not found. Please register first or provide an organization slug.',
      );
    }

    const tenant = await Tenant.findOne({slug: tenantSlug});
    if (!tenant) {
      throw new ApiError(404, `Organization '${tenantSlug}' not found.`);
    }

    if (tenant.status === 'suspended') {
      throw new ApiError(403, 'This organization is suspended. Signups are blocked.');
    }

    if (tenant.settings && tenant.settings.allowStudentSignup === false) {
      throw new ApiError(403, 'Self-registration is disabled for this organization.');
    }

    tenantName = tenant.name;

    const randomPassword = crypto.randomBytes(16).toString('hex');

    user = await User.create({
      name,
      email,
      passwordHash: randomPassword,
      role: 'student',
      tenantId: tenant._id,
      googleId: sub,
      avatarUrl: picture || '',
      isActive: true,
      isDeleted: false,
    });
  }

  user.lastLoginAt = new Date();
  await user.save({validateBeforeSave: false});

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
      tenantName,
      avatarUrl: user.avatarUrl,
    },
  };
};

const forgotPassword = async (email) => {
  const user = await User.findOne({email, isDeleted: false});
  if (!user) {
    throw new ApiError(404, 'No account found with this email address.');
  }

  // Generate a random 6-digit numeric OTP code
  const otp = Math.floor(100000 + Math.random() * 900000).toString();

  // Hash OTP before storing (SHA-256 — raw OTP is only sent over email, never stored)
  const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

  user.forgotPasswordOtp = otpHash;
  // OTP expires in 2 minutes (120,000 milliseconds)
  user.forgotPasswordOtpExpiresAt = Date.now() + 120000;
  await user.save({validateBeforeSave: false});

  const emailSent = await emailService.sendForgotPasswordEmail(user, otp);
  if (!emailSent) {
    throw new ApiError(
      500,
      'Failed to send password reset email. Please check configuration.',
    );
  }

  return {success: true};
};

const resetPassword = async (email, otp, newPassword) => {
  // Hash incoming OTP to compare against stored hash
  const otpHash = crypto.createHash('sha256').update(otp).digest('hex');

  const user = await User.findOne({
    email,
    forgotPasswordOtp: otpHash,
    forgotPasswordOtpExpiresAt: {$gt: new Date()},
    isDeleted: false,
  });

  if (!user) {
    throw new ApiError(400, 'Invalid or expired OTP code.');
  }

  user.passwordHash = newPassword;
  user.forgotPasswordOtp = null;
  user.forgotPasswordOtpExpiresAt = null;

  await user.save();
  return {success: true};
};

module.exports = {
  register,
  login,
  logout,
  refresh,
  getMe,
  updateProfile,
  changePassword,
  googleLogin,
  forgotPassword,
  resetPassword,
};
