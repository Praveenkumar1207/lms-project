import api from './api';
import {API_PATHS} from '../constants/api';

export const listTenants = (page = 1, limit = 10) => {
  return api.get(API_PATHS.SUPERADMIN.TENANTS, {
    params: {page, limit},
  });
};

export const createTenant = (tenantData) => {
  return api.post(API_PATHS.SUPERADMIN.TENANTS, tenantData);
};

export const updateTenant = (tenantId, tenantData) => {
  const url = API_PATHS.SUPERADMIN.TENANT_DETAIL.replace(':tenantId', tenantId);
  return api.patch(url, tenantData);
};

export const updateTenantStatus = (tenantId, status) => {
  const url = API_PATHS.SUPERADMIN.TENANT_STATUS.replace(':tenantId', tenantId);
  return api.patch(url, {status});
};

export const deleteTenant = (tenantId) => {
  const url = API_PATHS.SUPERADMIN.TENANT_DETAIL.replace(':tenantId', tenantId);
  return api.delete(url);
};

export const listTenantRequests = () => {
  return api.get('/admin/tenant-requests');
};

export const resolveTenantRequest = (requestId, status) => {
  return api.post(`/admin/tenant-requests/${requestId}/resolve`, {status});
};
