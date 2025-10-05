// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    PROFILE: '/auth/profile',
    REFRESH: '/auth/refresh'
  },

  // Restaurants
  RESTAURANTS: {
    LIST: '/restaurants',
    SEARCH: '/restaurants/search',
    DETAIL: (id) => `/restaurants/${id}`,
    CREATE: '/restaurants',
    UPDATE: (id) => `/restaurants/${id}`,
    MENU: (id) => `/restaurants/${id}/menu`,
    ORDERS: (id) => `/restaurants/${id}/orders`
  },

  // Orders
  ORDERS: {
    CREATE: '/orders',
    LIST: '/orders',
    DETAIL: (id) => `/orders/${id}`,
    UPDATE_STATUS: (id) => `/orders/${id}/status`,
    TRACK: (id) => `/orders/${id}/track`,
    CANCEL: (id) => `/orders/${id}`,
    RESTAURANT_ORDERS: (restaurantId) => `/orders/restaurant/${restaurantId}`
  }
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500
};

// User Roles
export const USER_ROLES = {
  CUSTOMER: 'customer',
  RESTAURANT_OWNER: 'restaurant_owner',
  ADMIN: 'admin'
};

// Order Status
export const ORDER_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  PREPARING: 'preparing',
  READY: 'ready',
  OUT_FOR_DELIVERY: 'out_for_delivery',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled'
};

// Order Types
export const ORDER_TYPES = {
  DELIVERY: 'delivery',
  PICKUP: 'pickup'
};

// Payment Methods
export const PAYMENT_METHODS = {
  CASH: 'cash',
  CARD: 'card',
  DIGITAL_WALLET: 'digital_wallet'
};

// Cuisine Types
export const CUISINE_TYPES = [
  'American', 'Italian', 'Chinese', 'Japanese', 'Mexican', 'Indian',
  'Thai', 'French', 'Mediterranean', 'Fast Food', 'Pizza', 'Seafood',
  'Vegetarian', 'Vegan', 'Desserts', 'Other'
];

// Price Ranges
export const PRICE_RANGES = [
  { value: '$', label: 'Budget-friendly' },
  { value: '$$', label: 'Moderate' },
  { value: '$$$', label: 'Expensive' },
  { value: '$$$$', label: 'Very Expensive' }
];

export default {
  API_BASE_URL,
  API_ENDPOINTS,
  HTTP_STATUS,
  USER_ROLES,
  ORDER_STATUS,
  ORDER_TYPES,
  PAYMENT_METHODS,
  CUISINE_TYPES,
  PRICE_RANGES
};
