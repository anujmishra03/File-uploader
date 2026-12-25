export const API_ENDPOINTS = {
  REGISTER: '/api/auth/register',
  LOGIN: '/api/auth/login',
  FILES: '/api/upload',
  fileById: (id) => `/api/upload/${encodeURIComponent(id)}`,
  downloadById: (id) => `/api/upload/download/${encodeURIComponent(id)}`,
};
