// User Types
export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  image?: string;
  bio?: string;
  favoriteRecipes: string[];
  createdRecipes: string[];
  role: 'user' | 'admin';
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    username: string;
    image?: string;
    bio?: string;
    role: string;
    token: string;
  };
}

// Recipe Types
export interface Recipe {
  _id: string;
  name: string;
  ingredients: string[];
  instructions: string[];
  prepTimeMinutes: number;
  cookTimeMinutes: number;
  servings: number;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  cuisine: string;
  caloriesPerServing?: number;
  tags: string[];
  image: string;
  rating: number;
  reviewCount: number;
  mealType: MealType[];
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    username: string;
    image?: string;
  } | string;
  createdAt: string;
  updatedAt: string;
}

export type MealType = 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack' | 'Dessert' | 'Appetizer' | 'Beverage' | 'Side Dish';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface RecipeResponse {
  success: boolean;
  data: {
    recipes: Recipe[];
    pagination: Pagination;
  };
}

export interface SingleRecipeResponse {
  success: boolean;
  data: Recipe;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Meal Plan Types
export interface MealPlan {
  _id: string;
  user: string;
  name: string;
  startDate: string;
  endDate: string;
  meals: MealDay[];
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface MealDay {
  day: string;
  items: MealItem[];
}

export interface MealItem {
  recipe: Recipe | string;
  mealType: 'Breakfast' | 'Lunch' | 'Dinner' | 'Snack';
  servings: number;
}

// API Response Types
export interface ApiError {
  success: false;
  message: string;
}

export interface ApiSuccess<T = any> {
  success: true;
  data: T;
  message?: string;
}

// Form Types
export interface LoginForm {
  email: string;
  password: string;
  rememberMe?: boolean;
}

export interface RegisterForm {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  username: string;
  bio?: string;
}

export interface RecipeFilters {
  page?: number;
  limit?: number;
  cuisine?: string;
  difficulty?: Difficulty;
  mealType?: MealType;
  tag?: string;
  maxPrepTime?: number;
  maxCookTime?: number;
  maxTotalTime?: number;
  maxCalories?: number;
  search?: string;
  sortBy?: string;
}

// Nutrition Info
export interface NutritionInfo {
  calories: number;
  fat: number;
  carbs: number;
  protein: number;
}
