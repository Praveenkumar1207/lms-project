import api from './api';
import {API_PATHS} from '../constants/api';

// Auth Service

// Register a new Student within a Tenant organization
export const register = (data) => {
  return api.post('/auth/register', data);
};

// Authenticate credentials and establish login session
export const login = (credentials) => {
  return api.post('/auth/login', credentials);
};

// Terminate a login session by revoking the refresh token
export const logout = (refreshToken) => {
  return api.post('/auth/logout', {refreshToken});
};

// Issue new access/refresh tokens using an active refresh token
export const refresh = (refreshToken) => {
  return api.post('/auth/refresh', {refreshToken});
};

// Fetch detailed profile of authenticated user
export const getMe = () => {
  return api.get('/auth/me');
};

// Update basic user profile metadata
export const updateProfile = (data) => {
  return api.patch(API_PATHS.AUTH.ME, data);
};

// Change own password securely
export const changePassword = (passwords) => {
  return api.post(API_PATHS.AUTH.CHANGE_PASSWORD, passwords);
};

export const getPublicTenants = () => {
  return api.get('/tenants/public');
};

export const requestTenant = (data) => {
  return api.post('/tenants/request', data);
};

export const googleLogin = (idToken, tenantSlug) => {
  return api.post(API_PATHS.AUTH.GOOGLE, {idToken, tenantSlug});
};

export const forgotPassword = (email) => {
  return api.post(API_PATHS.AUTH.FORGOT_PASSWORD, {email});
};

export const resetPassword = (email, otp, password) => {
  return api.post(API_PATHS.AUTH.RESET_PASSWORD, {email, otp, password});
};
