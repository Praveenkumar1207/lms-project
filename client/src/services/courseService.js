import api from './api';
import {API_PATHS} from '../constants/api';

// Course Service

// Retrieve courses with filters (scoping handled by backend role)
export const getCourses = (params) => {
  return api.get(API_PATHS.COURSES.LIST, {params});
};

// Get details of a single course by ID
export const getCourse = (courseId) => {
  return api.get(API_PATHS.COURSES.DETAIL.replace(':courseId', courseId));
};

// Create a new course in draft mode (Teacher only)
export const createCourse = (data) => {
  return api.post(API_PATHS.COURSES.LIST, data);
};

// Update course details (Teacher owner or Tenant Admin)
export const updateCourse = (courseId, data) => {
  return api.patch(API_PATHS.COURSES.DETAIL.replace(':courseId', courseId), data);
};

// Retrieve list of course categories
export const getCategories = () => {
  return api.get(API_PATHS.CATEGORIES.LIST);
};

// Retrieve list of educators in the same organization
export const getEducators = () => {
  return api.get(API_PATHS.COURSES.EDUCATORS);
};

// Purchase a course using a payment ID (simulated Razorpay capture)
export const purchaseCourse = (courseId, paymentId) => {
  return api.post(API_PATHS.COURSES.PURCHASE.replace(':courseId', courseId), {paymentId});
};
