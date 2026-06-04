import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * categoryService.js — course category CRUD.
 * Ownership: Praveen (Sprint 8).
 */

/**
 * List all categories (tenant-scoped on backend).
 */
export const listCategories = () => {
  return api.get(API_PATHS.CATEGORIES.LIST);
};

/**
 * Create a new category.
 * @param {Object} data - { name, description }
 */
export const createCategory = (data) => {
  return api.post(API_PATHS.CATEGORIES.LIST, data);
};

/**
 * Update an existing category.
 * @param {string} categoryId
 * @param {Object} data
 */
export const updateCategory = (categoryId, data) => {
  const url = API_PATHS.CATEGORIES.DETAIL.replace(':categoryId', categoryId);
  return api.patch(url, data);
};

/**
 * Delete a category.
 * @param {string} categoryId
 */
export const deleteCategory = (categoryId) => {
  const url = API_PATHS.CATEGORIES.DETAIL.replace(':categoryId', categoryId);
  return api.delete(url);
};
