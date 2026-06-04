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
export const listAllUsers = (page = 1, limit = 20, filters = {}) => {
  return api.get(API_PATHS.SUPERADMIN.USERS, {
    params: {page, limit, ...filters},
  });
};

/**
 * Get a single user's detail (SuperAdmin only).
 * @param {string} userId
 */
export const getUserDetail = (userId) => {
  const url = API_PATHS.SUPERADMIN.USER_DETAIL.replace(':userId', userId);
  return api.get(url);
};

/**
 * Update user status — activate or deactivate (SuperAdmin only).
 * @param {string} userId
 * @param {boolean} isActive
 */
export const updateUserStatus = (userId, isActive) => {
  const url = API_PATHS.SUPERADMIN.USER_STATUS.replace(':userId', userId);
  return api.patch(url, {isActive});
};

/**
 * Reset a user's password (SuperAdmin only).
 * @param {string} userId
 * @param {string} newPassword
 */
export const resetUserPassword = (userId, newPassword) => {
  const url = API_PATHS.SUPERADMIN.USER_RESET_PASSWORD.replace(':userId', userId);
  return api.post(url, {password: newPassword});
};

/**
 * Create a new tenant admin user (SuperAdmin only).
 * @param {Object} userData - { name, email, password, tenantId }
 */
export const createTenantAdmin = (userData) => {
  return api.post(API_PATHS.SUPERADMIN.CREATE_TENANT_ADMIN, userData);
};

// ── TenantAdmin: Tenant-scoped user management ──

/**
 * List users within a tenant (TenantAdmin only).
 * @param {number} [page=1]
 * @param {number} [limit=20]
 * @param {Object} [filters] - { role, isActive }
 */
export const listTenantUsers = (page = 1, limit = 20, filters = {}) => {
  return api.get(API_PATHS.TENANT.USERS, {
    params: {page, limit, ...filters},
  });
};

/**
 * Get a single tenant user's detail.
 * @param {string} userId
 */
export const getTenantUserDetail = (userId) => {
  const url = API_PATHS.TENANT.USER_DETAIL.replace(':userId', userId);
  return api.get(url);
};

/**
 * Update tenant user status (activate / deactivate).
 * @param {string} userId
 * @param {boolean} isActive
 */
export const updateTenantUserStatus = (userId, isActive) => {
  const url = API_PATHS.TENANT.USER_STATUS.replace(':userId', userId);
  return api.patch(url, {isActive});
};

/**
 * Reset a tenant user's password.
 * @param {string} userId
 * @param {string} newPassword
 */
export const resetTenantUserPassword = (userId, newPassword) => {
  const url = API_PATHS.TENANT.USER_RESET_PASSWORD.replace(':userId', userId);
  return api.post(url, {password: newPassword});
};
