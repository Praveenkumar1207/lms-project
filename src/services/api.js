import axios from 'axios';
import {env} from '../config/index.js';

// Create a custom axios instance
const api = axios.create({
  baseURL: env.API_URL || env.API_BASE_URL || '/api/v1',
});

// Request Interceptor: Attach access token and set Content-Type dynamically
api.interceptors.request.use(
    (config) => {
      const accessToken = localStorage.getItem('accessToken');
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      // Let axios auto-detect Content-Type for FormData (multipart/form-data),
      // otherwise default to application/json for plain object payloads.
      if (!(config.data instanceof FormData)) {
        config.headers['Content-Type'] = config.headers['Content-Type'] || 'application/json';
      }
      return config;
    },
    (error) => {
      return Promise.reject(error);
    },
);

let authStore = null;
let authActions = null;

export const setAuthStore = (store, actions) => {
  authStore = store;
  authActions = actions;
};

// Response Interceptor: Handle errors and potentially refresh tokens globally
api.interceptors.response.use(
    (response) => response.data,
    async (error) => {
      const originalRequest = error.config;

      // Handle 401 Unauthorized (Token expiry)
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          const refreshToken = localStorage.getItem('refreshToken');
          if (refreshToken) {
            const res = await axios.post(`${api.defaults.baseURL}/auth/refresh`,
                {refreshToken});
            const {accessToken, refreshToken: newRefreshToken, user} = res.data.data;

            localStorage.setItem('accessToken', accessToken);
            localStorage.setItem('refreshToken', newRefreshToken);

            if (authStore && authActions) {
              authStore.dispatch(authActions.setCredentials({user, accessToken, refreshToken: newRefreshToken}));
            }

            // Retry the original request
            api.defaults.headers.common['Authorization'] =
            `Bearer ${accessToken}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
        // If refresh fails, log the user out
          localStorage.removeItem('accessToken');
          localStorage.removeItem('refreshToken');
          if (authStore && authActions) {
            authStore.dispatch(authActions.clearCredentials());
          }
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }

      // Pass the error back down to the calling service
      return Promise.reject(error?.response?.data || error);
    },
);

export const getStoredAccessToken = () => localStorage.getItem('accessToken');
export const setStoredTokens = ({accessToken, refreshToken}) => {
  if (accessToken) localStorage.setItem('accessToken', accessToken);
  if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
};
export const clearStoredTokens = () => {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
};

export default api;
