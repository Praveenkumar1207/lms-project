import api from './api';
import {API_PATHS} from '../constants/api';

export const listTenants = async (page = 1, limit = 10) => {
  const response = await api.get(API_PATHS.SUPERADMIN.TENANTS, {
    params: {page, limit},
  });
  return response.data;
};

export const createTenant = async (tenantData) => {
  const response = await api.post(
      API_PATHS.SUPERADMIN.TENANTS,
      tenantData,
  );
  return response.data;
};

export const updateTenant = async (tenantId, tenantData) => {
  const url = API_PATHS.SUPERADMIN.TENANT_DETAIL.replace(':tenantId', tenantId);
  const response = await api.patch(url, tenantData);
  return response.data;
};

export const updateTenantStatus = async (tenantId, status) => {
  const url = API_PATHS.SUPERADMIN.TENANT_STATUS.replace(':tenantId', tenantId);
  const response = await api.patch(url, {status});
  return response.data;
};

export const deleteTenant = async (tenantId) => {
  const url = API_PATHS.SUPERADMIN.TENANT_DETAIL.replace(':tenantId', tenantId);
  const response = await api.delete(url);
  return response.data;
};
