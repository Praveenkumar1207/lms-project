import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * categoryService.js — course category CRUD.
 * Ownership: Praveen (Sprint 8).
 */

/**
 * List all categories (tenant-scoped on backend).
 */
export const listCategories = async () => {
  const response = await api.get(API_PATHS.CATEGORIES.LIST);
  return response.data;
};

/**
 * Create a new category.
 * @param {Object} data - { name, description }
 */
export const createCategory = async (data) => {
  const response = await api.post(API_PATHS.CATEGORIES.LIST, data);
  return response.data;
};

/**
 * Update an existing category.
 * @param {string} categoryId
 * @param {Object} data
 */
export const updateCategory = async (categoryId, data) => {
  const url = API_PATHS.CATEGORIES.DETAIL.replace(':categoryId', categoryId);
  const response = await api.patch(url, data);
  return response.data;
};

/**
 * Delete a category.
 * @param {string} categoryId
 */
export const deleteCategory = async (categoryId) => {
  const url = API_PATHS.CATEGORIES.DETAIL.replace(':categoryId', categoryId);
  const response = await api.delete(url);
  return response.data;
};
