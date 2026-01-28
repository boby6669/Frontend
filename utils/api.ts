import { API_CONFIG, API_ENDPOINTS } from '@/constants/config';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_KEY = '@recipe_auth_token';

// Get stored token
export const getToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (error) {
    console.error('Error getting token:', error);
    return null;
  }
};

// Store token
export const setToken = async (token: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    console.error('Error storing token:', error);
  }
};

// Remove token
export const removeToken = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
  } catch (error) {
    console.error('Error removing token:', error);
  }
};

// API client
interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  requiresAuth?: boolean;
}

export const apiClient = async (
  endpoint: string,
  options: RequestOptions = {}
): Promise<any> => {
  const {
    method = 'GET',
    headers = {},
    body,
    requiresAuth = false,
  } = options;

  const url = `${API_CONFIG.BASE_URL}${endpoint}`;

  const config: RequestInit = {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
  };

  // Add auth token if required
  if (requiresAuth) {
    const token = await getToken();
    if (token) {
      config.headers = {
        ...config.headers,
        Authorization: `Bearer ${token}`,
      };
    }
  }

  // Add body for POST/PUT requests
  if (body && (method === 'POST' || method === 'PUT')) {
    config.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    console.log(`🌐 [${method}] ${endpoint}:`, response.status, data);

    if (!response.ok) {
      const errorMessage = data.message || `HTTP ${response.status}: ${response.statusText}`;
      console.error(`❌ API Error [${response.status}]:`, errorMessage);
      throw new Error(errorMessage);
    }

    return data;
  } catch (error: any) {
    console.error('❌ API Client Error:', error.message);
    throw error;
  }
};

// Authentication API calls
export const authApi = {
  login: async (email: string, password: string) => {
    try {
      const response = await apiClient(API_ENDPOINTS.LOGIN, {
        method: 'POST',
        body: { email, password },
      });
      
      console.log('📡 API Login response:', response);
      
      if (response.success && response.data?.token) {
        console.log('✅ Token received, storing...');
        await setToken(response.data.token);
      }
      return response;
    } catch (error) {
      console.error('❌ Login API error:', error);
      throw error;
    }
  },

  register: async (userData: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    username: string;
    bio?: string;
  }) => {
    const response = await apiClient(API_ENDPOINTS.REGISTER, {
      method: 'POST',
      body: userData,
    });
    if (response.data?.token) {
      await setToken(response.data.token);
    }
    return response;
  },

  getMe: async () => {
    return await apiClient(API_ENDPOINTS.GET_ME, {
      requiresAuth: true,
    });
  },

  logout: async () => {
    await removeToken();
  },
};

// Recipe API calls
export const recipeApi = {
  getRecipes: async (filters?: any) => {
    const queryParams = new URLSearchParams(filters).toString();
    const endpoint = queryParams
      ? `${API_ENDPOINTS.GET_RECIPES}?${queryParams}`
      : API_ENDPOINTS.GET_RECIPES;
    return await apiClient(endpoint);
  },

  getRecipe: async (id: string) => {
    return await apiClient(API_ENDPOINTS.GET_RECIPE(id));
  },

  searchRecipes: async (query: string, page = 1, limit = 10) => {
    return await apiClient(
      `${API_ENDPOINTS.SEARCH_RECIPES}?q=${query}&page=${page}&limit=${limit}`
    );
  },

  getCuisines: async () => {
    return await apiClient(API_ENDPOINTS.GET_CUISINES);
  },

  getTags: async () => {
    return await apiClient(API_ENDPOINTS.GET_TAGS);
  },

  createRecipe: async (recipeData: any) => {
    return await apiClient(API_ENDPOINTS.CREATE_RECIPE, {
      method: 'POST',
      body: recipeData,
      requiresAuth: true,
    });
  },
};

// User API calls
export const userApi = {
  getMe: async () => {
    return await apiClient(API_ENDPOINTS.GET_ME, {
      requiresAuth: true,
    });
  },

  getProfile: async () => {
    return await apiClient(API_ENDPOINTS.GET_PROFILE, {
      requiresAuth: true,
    });
  },

  updateProfile: async (profileData: any) => {
    return await apiClient(API_ENDPOINTS.UPDATE_PROFILE, {
      method: 'PUT',
      body: profileData,
      requiresAuth: true,
    });
  },

  getFavorites: async (page = 1, limit = 10) => {
    return await apiClient(
      `${API_ENDPOINTS.GET_FAVORITES}?page=${page}&limit=${limit}`,
      {
        requiresAuth: true,
      }
    );
  },

  addFavorite: async (recipeId: string) => {
    return await apiClient(API_ENDPOINTS.ADD_FAVORITE(recipeId), {
      method: 'POST',
      requiresAuth: true,
    });
  },

  removeFavorite: async (recipeId: string) => {
    return await apiClient(API_ENDPOINTS.REMOVE_FAVORITE(recipeId), {
      method: 'DELETE',
      requiresAuth: true,
    });
  },
};
