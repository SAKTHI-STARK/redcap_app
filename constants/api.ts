// API Configuration - Change these endpoints to match your MERN backend
export const API_CONFIG = {
  BASE_URL: 'https://redcap-website.onrender.com', // Change this to your backend URL
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/register',
      REFRESH: '/api/auth/refresh',
    },
    USER: {
      PROFILE: '/api/user/profile',
      UPDATE: '/api/user/update',
    },
    BOOKINGS: {
      LIST: '/api/bookings',
      CREATE: '/api/bookings',
    },
  },
  TIMEOUT: 10000,
};

export const API_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
};