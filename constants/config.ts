// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://localhost:5001/api',
  TIMEOUT: 10000,
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
  GET_ME: '/auth/me',
  REFRESH_TOKEN: '/auth/refresh',
  
  // Users
  GET_PROFILE: '/users/profile',
  UPDATE_PROFILE: '/users/profile',
  UPDATE_PASSWORD: '/users/password',
  GET_FAVORITES: '/users/favorites',
  ADD_FAVORITE: (recipeId: string) => `/users/favorites/${recipeId}`,
  REMOVE_FAVORITE: (recipeId: string) => `/users/favorites/${recipeId}`,
  
  // Recipes
  GET_RECIPES: '/recipes',
  GET_RECIPE: (id: string) => `/recipes/${id}`,
  CREATE_RECIPE: '/recipes',
  UPDATE_RECIPE: (id: string) => `/recipes/${id}`,
  DELETE_RECIPE: (id: string) => `/recipes/${id}`,
  SEARCH_RECIPES: '/recipes/search',
  GET_CUISINES: '/recipes/cuisines',
  GET_TAGS: '/recipes/tags',
  
  // Meal Plans
  GET_MEAL_PLANS: '/meal-plans',
  GET_MEAL_PLAN: (id: string) => `/meal-plans/${id}`,
  CREATE_MEAL_PLAN: '/meal-plans',
  UPDATE_MEAL_PLAN: (id: string) => `/meal-plans/${id}`,
  DELETE_MEAL_PLAN: (id: string) => `/meal-plans/${id}`,
};

// Colors based on the design
export const COLORS = {
  // Primary - Green/Olive theme from splash screen
  primary: '#7FA650',
  primaryDark: '#6B8E3F',
  primaryLight: '#9BC167',
  
  // Accent - Orange/Yellow from buttons
  accent: '#F5A623',
  accentLight: '#FFB84D',
  
  // Social buttons
  google: '#DB4437',
  facebook: '#4267B2',
  twitter: '#1DA1F2',
  
  // Neutrals
  background: '#F8F8F8',
  card: '#FFFFFF',
  text: '#333333',
  textLight: '#757575',
  textLighter: '#9E9E9E',
  border: '#E0E0E0',
  
  // Status
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
  info: '#2196F3',
  
  // Nutrition colors (from circular progress)
  cal: '#FF6B6B',
  fat: '#4ECDC4',
  carbs: '#FFE66D',
  protein: '#A8E6CF',
  
  // Rating star
  star: '#FFD700',
};

// App Constants
export const APP_CONSTANTS = {
  APP_NAME: 'Recipe Book',
  PAGINATION_LIMIT: 10,
  MAX_IMAGE_SIZE: 5 * 1024 * 1024, // 5MB
};
