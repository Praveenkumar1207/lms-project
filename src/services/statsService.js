import api from './api';
import {API_PATHS} from '../constants/api';

export const getTenantStats = async () => {
  const response = await api.get(API_PATHS.TENANT.STATS);
  return response.data;
};

export const getSuperAdminStats = async () => {
  const response = await api.get(API_PATHS.SUPERADMIN.STATS);
  return response.data;
};

export const getSystemHealth = async () => {
  const response = await api.get(API_PATHS.SUPERADMIN.HEALTH);
  return response.data;
};

export const getStats = async () => {
  const response = await api.get(API_PATHS.STATS);
  return response.data;
};
