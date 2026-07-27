const authService = require('../services/authService');
const auditService = require('../services/auditService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

// Handle student registration request
const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body);

  const user = result.user;
  const userName = user.name || user.email || 'Unknown User';

  await auditService.logAction({
    tenantId: user.tenantId || null,
    userId: user.id,
    userName: userName,
    userRole: user.role || 'student',
    action: 'USER_CREATE',
    targetType: 'User',
    targetId: user.id,
    description: `User ${userName} (${user.email}) registered as ${user.role}.`,
    req,
  });

  return ApiResponse.success(
    res,
    result,
    'Student registration successful. Welcome aboard!',
    201,
  );
});

// Handle login request
const login = asyncHandler(async (req, res) => {
  const {email, password} = req.body;
  const result = await authService.login(email, password);

  // Log successful login
  const user = result.user;
  await auditService.logAction({
    tenantId: user.tenantId,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: 'USER_LOGIN',
    targetType: 'User',
    targetId: user.id,
    description: `User ${user.name} (${user.email}) successfully logged in.`,
    req,
  });

  return ApiResponse.success(
    res,
    result,
    'Login successful. Welcome back!',
  );
});

// Handle logout request
const logout = asyncHandler(async (req, res) => {
  const {refreshToken} = req.body;
  await authService.logout(refreshToken);

  if (req.user) {
    const userProfile = await authService.getMe(req.user.id);
    await auditService.logAction({
      tenantId: userProfile.tenantId,
      userId: userProfile._id,
      userName: userProfile.name,
      userRole: userProfile.role,
      action: 'USER_LOGOUT',
      targetType: 'User',
      targetId: userProfile._id,
      description: `User ${userProfile.name} successfully logged out.`,
      req,
    });
  }

  return ApiResponse.success(
    res,
    null,
    'Logout successful.',
  );
});

// Handle token refresh request
const refresh = asyncHandler(async (req, res) => {
  const {refreshToken} = req.body;
  const result = await authService.refresh(refreshToken);
  return ApiResponse.success(
    res,
    result,
    'Access token successfully refreshed.',
  );
});

// Get current authenticated user profile
const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getMe(req.user.id);
  const userObj = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    tenantId: user.tenantId ? (user.tenantId._id ? user.tenantId._id.toString() :
      user.tenantId.toString()) : null,
    tenantName: user.tenantId && user.tenantId.name ? user.tenantId.name : null,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt,
  };
  return ApiResponse.success(
    res,
    userObj,
    'User profile retrieved successfully.',
  );
});

// Update current authenticated user profile metadata
const updateMe = asyncHandler(async (req, res) => {
  const updatedUser = await authService.updateProfile(req.user.id, req.body);
  const userObj = {
    id: updatedUser._id.toString(),
    name: updatedUser.name,
    email: updatedUser.email,
    role: updatedUser.role,
    tenantId: updatedUser.tenantId ? (updatedUser.tenantId._id ?
      updatedUser.tenantId._id.toString() : updatedUser.tenantId.toString()) : null,
    tenantName: updatedUser.tenantId && updatedUser.tenantId.name ?
      updatedUser.tenantId.name : null,
    avatarUrl: updatedUser.avatarUrl,
  };
  return ApiResponse.success(
    res,
    userObj,
    'Profile successfully updated.',
  );
});

const changePassword = asyncHandler(async (req, res) => {
  const {oldPassword, newPassword} = req.body;
  await authService.changePassword(req.user.id, oldPassword, newPassword);

  const userProfile = await authService.getMe(req.user.id);
  await auditService.logAction({
    tenantId: userProfile.tenantId,
    userId: userProfile._id,
    userName: userProfile.name,
    userRole: userProfile.role,
    action: 'PASSWORD_CHANGE',
    targetType: 'User',
    targetId: userProfile._id,
    description: `User ${userProfile.name} changed their account password.`,
    req,
  });

  return ApiResponse.success(
    res,
    null,
    'Password changed successfully.',
  );
});

const googleLogin = asyncHandler(async (req, res) => {
  const {idToken, tenantSlug} = req.body;
  const result = await authService.googleLogin(idToken, tenantSlug);

  const user = result.user;
  const userName = user.name || user.email || 'Unknown User';

  await auditService.logAction({
    tenantId: user.tenantId || null,
    userId: user.id,
    userName: userName,
    userRole: user.role || 'student',
    action: 'USER_LOGIN',
    targetType: 'User',
    targetId: user.id,
    description: `User ${userName} (${user.email}) successfully logged in via Google OAuth.`,
    req,
  });

  return ApiResponse.success(
    res,
    result,
    'Login successful via Google. Welcome!',
  );
});

const forgotPassword = asyncHandler(async (req, res) => {
  const {email} = req.body;
  await authService.forgotPassword(email);

  return ApiResponse.success(
    res,
    null,
    'A password reset link has been successfully sent to your email address.',
  );
});

const resetPassword = asyncHandler(async (req, res) => {
  const {email, otp, password} = req.body;
  await authService.resetPassword(email, otp, password);

  return ApiResponse.success(
    res,
    null,
    'Password has been successfully reset. You can now log in.',
  );
});

module.exports = {
  register,
  login,
  logout,
  refresh,
  getMe,
  updateMe,
  changePassword,
  googleLogin,
  forgotPassword,
  resetPassword,
};
