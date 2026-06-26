import api from './api';
import {API_PATHS} from '../constants/api';

export const getTenantStats = () => {
  return api.get(API_PATHS.TENANT.STATS);
};

export const getSuperAdminStats = () => {
  return api.get(API_PATHS.SUPERADMIN.STATS);
};

export const getSystemHealth = () => {
  return api.get(API_PATHS.SUPERADMIN.HEALTH);
};

export const getStats = () => {
  return api.get(API_PATHS.STATS);
};
