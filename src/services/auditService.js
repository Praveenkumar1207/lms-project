import api from './api';
import {API_PATHS} from '../constants/api';

export const getSuperAdminAuditLogs = (params = {}) => {
  return api.get(API_PATHS.SUPERADMIN.AUDIT_LOGS, {params});
};

export const getTenantAdminAuditLogs = (params = {}) => {
  return api.get(API_PATHS.TENANT.AUDIT_LOGS, {params});
};
