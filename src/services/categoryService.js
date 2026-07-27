import api from './api';
import {API_PATHS} from '../constants/api';

// categoryService.js — course category CRUD.

// List all categories (tenant-scoped on backend).
export const listCategories = () => {
  return api.get(API_PATHS.CATEGORIES.LIST);
};

// Create a new category.
export const createCategory = (data) => {
  return api.post(API_PATHS.CATEGORIES.LIST, data);
};

// Update an existing category.
export const updateCategory = (categoryId, data) => {
  const url = API_PATHS.CATEGORIES.DETAIL.replace(':categoryId', categoryId);
  return api.patch(url, data);
};

// Delete a category.
export const deleteCategory = (categoryId) => {
  const url = API_PATHS.CATEGORIES.DETAIL.replace(':categoryId', categoryId);
  return api.delete(url);
};
