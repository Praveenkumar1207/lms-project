import api from './api';
import {API_PATHS} from '../constants/api';

export const getSuperAdminAuditLogs = async (params = {}) => {
  const response = await api.get(API_PATHS.SUPERADMIN.AUDIT_LOGS, {params});
  return response.data;
};

export const getTenantAdminAuditLogs = async (params = {}) => {
  const response = await api.get(API_PATHS.TENANT.AUDIT_LOGS, {params});
  return response.data;
};
