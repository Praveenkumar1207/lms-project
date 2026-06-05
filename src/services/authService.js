import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * Auth Service
 * Contains all the API calls related to authentication and user management
 */

/**
 * Register a new Student within a Tenant organization
 * @param {Object} data - { name, email, password, tenantSlug }
 * @returns {Promise<Object>} new tokens + user object
 */
export const register = (data) => {
  return api.post('/auth/register', data);
};

/**
 * Authenticate credentials and establish login session
 * @param {Object} credentials - { email, password }
 * @returns {Promise<Object>} tokens + user object
 */
export const login = (credentials) => {
  return api.post('/auth/login', credentials);
};

/**
 * Terminate a login session by revoking the refresh token
 * @param {string} refreshToken
 * @returns {Promise<void>}
 */
export const logout = (refreshToken) => {
  return api.post('/auth/logout', {refreshToken});
};

/**
 * Issue new access/refresh tokens using an active refresh token
 * @param {string} refreshToken
 * @returns {Promise<Object>} new tokens + user object
 */
export const refresh = (refreshToken) => {
  return api.post('/auth/refresh', {refreshToken});
};

/**
 * Fetch detailed profile of authenticated user
 * @returns {Promise<Object>} user document
 */
export const getMe = () => {
  return api.get('/auth/me');
};

/**
 * Update basic user profile metadata
 * @param {Object} data - { name, avatarUrl }
 * @returns {Promise<Object>} updated user
 */
export const updateProfile = (data) => {
  return api.patch(API_PATHS.AUTH.ME, data);
};

/**
 * Change own password securely
 * @param {Object} passwords - { oldPassword, newPassword }
 * @returns {Promise<void>}
 */
export const changePassword = (passwords) => {
  return api.post(API_PATHS.AUTH.CHANGE_PASSWORD, passwords);
};

export const getPublicTenants = () => {
  return api.get('/tenants/public');
};

export const requestTenant = (data) => {
  return api.post('/tenants/request', data);
};
