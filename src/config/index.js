export const env = {
  API_URL: import.meta.env.VITE_API_URL || '',
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || '/api/v1',
  GOOGLE_CLIENT_ID: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
};

export default env;
