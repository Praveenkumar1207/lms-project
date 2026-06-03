import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * userService.js — all user-related API calls.
 * Used by: SuperAdmin (platform-wide), TenantAdmin (tenant-scoped).
 *
 * All routes are scoped by tenantId on the backend via middleware.
 * SuperAdmin routes live under /admin/users; TenantAdmin under /tenant/users.
 */

// ── SuperAdmin: Platform-wide user management ──

/**
 * List all platform users (SuperAdmin only).
 * @param {number} [page=1]
 * @param {number} [limit=20]
 * @param {Object} [filters] - { role, isActive }
 */
export const listAllUsers = async (page = 1, limit = 20, filters = {}) => {
  const response = await api.get(API_PATHS.SUPERADMIN.USERS, {
    params: {page, limit, ...filters},
  });
  return response.data;
};

/**
 * Get a single user's detail (SuperAdmin only).
 * @param {string} userId
 */
export const getUserDetail = async (userId) => {
  const url = API_PATHS.SUPERADMIN.USER_DETAIL.replace(':userId', userId);
  const response = await api.get(url);
  return response.data;
};

/**
 * Update user status — activate or deactivate (SuperAdmin only).
 * @param {string} userId
 * @param {boolean} isActive
 */
export const updateUserStatus = async (userId, isActive) => {
  const url = API_PATHS.SUPERADMIN.USER_STATUS.replace(':userId', userId);
  const response = await api.patch(url, {isActive});
  return response.data;
};

/**
 * Reset a user's password (SuperAdmin only).
 * @param {string} userId
 * @param {string} newPassword
 */
export const resetUserPassword = async (userId, newPassword) => {
  const url = API_PATHS.SUPERADMIN.USER_RESET_PASSWORD.replace(':userId', userId);
  const response = await api.patch(url, {newPassword});
  return response.data;
};

/**
 * Create a new tenant admin user (SuperAdmin only).
 * @param {Object} userData - { name, email, password, tenantId }
 */
export const createTenantAdmin = async (userData) => {
  const response = await api.post(API_PATHS.SUPERADMIN.CREATE_TENANT_ADMIN, userData);
  return response.data;
};

// ── TenantAdmin: Tenant-scoped user management ──

/**
 * List users within a tenant (TenantAdmin only).
 * @param {number} [page=1]
 * @param {number} [limit=20]
 * @param {Object} [filters] - { role, isActive }
 */
export const listTenantUsers = async (page = 1, limit = 20, filters = {}) => {
  const response = await api.get(API_PATHS.TENANT.USERS, {
    params: {page, limit, ...filters},
  });
  return response.data;
};

/**
 * Get a single tenant user's detail.
 * @param {string} userId
 */
export const getTenantUserDetail = async (userId) => {
  const url = API_PATHS.TENANT.USER_DETAIL.replace(':userId', userId);
  const response = await api.get(url);
  return response.data;
};

/**
 * Update tenant user status (activate / deactivate).
 * @param {string} userId
 * @param {boolean} isActive
 */
export const updateTenantUserStatus = async (userId, isActive) => {
  const url = API_PATHS.TENANT.USER_STATUS.replace(':userId', userId);
  const response = await api.patch(url, {isActive});
  return response.data;
};

/**
 * Reset a tenant user's password.
 * @param {string} userId
 * @param {string} newPassword
 */
export const resetTenantUserPassword = async (userId, newPassword) => {
  const url = API_PATHS.TENANT.USER_RESET_PASSWORD.replace(':userId', userId);
  const response = await api.patch(url, {newPassword});
  return response.data;
};
