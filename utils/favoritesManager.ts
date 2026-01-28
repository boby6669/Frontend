/**
 * Favorites Manager Utility
 * Handles all favorite operations with database synchronization
 */

import { userApi } from './api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const FAVORITES_CACHE_KEY = '@recipe_favorites_cache';

interface Favorite {
  _id: string;
  name: string;
  image: string;
  cuisine: string;
  rating: number;
}

/**
 * Get all user's favorite recipes from database
 * @returns Array of favorite recipes
 */
export const getFavoritesFromDatabase = async (): Promise<Favorite[]> => {
  try {
    const response = await userApi.getFavorites(1, 100);
    if (response.success && response.data?.favorites) {
      // Cache favorites locally for offline access
      await AsyncStorage.setItem(
        FAVORITES_CACHE_KEY,
        JSON.stringify(response.data.favorites)
      );
      return response.data.favorites;
    }
    return [];
  } catch (error) {
    console.error('Error fetching favorites:', error);
    // Return cached favorites if available
    try {
      const cached = await AsyncStorage.getItem(FAVORITES_CACHE_KEY);
      return cached ? JSON.parse(cached) : [];
    } catch {
      return [];
    }
  }
};

/**
 * Add recipe to favorites in database
 * @param recipeId - ID of recipe to add
 * @returns Success status
 */
export const addToFavoritesDatabase = async (recipeId: string): Promise<boolean> => {
  try {
    const response = await userApi.addFavorite(recipeId);
    if (response.success) {
      console.log('✓ Added to favorites (Database):', recipeId);
      return true;
    }
    return false;
  } catch (error: any) {
    console.error('Error adding to favorites:', error.message);
    if (error.message.includes('already in favorites')) {
      console.log('Recipe already in favorites');
      return true;
    }
    return false;
  }
};

/**
 * Remove recipe from favorites in database
 * @param recipeId - ID of recipe to remove
 * @returns Success status
 */
export const removeFromFavoritesDatabase = async (recipeId: string): Promise<boolean> => {
  try {
    const response = await userApi.removeFavorite(recipeId);
    if (response.success) {
      console.log('✓ Removed from favorites (Database):', recipeId);
      return true;
    }
    return false;
  } catch (error: any) {
    console.error('Error removing from favorites:', error.message);
    return false;
  }
};

/**
 * Check if recipe is in user's favorites
 * @param recipeId - ID of recipe to check
 * @param favorites - Array of favorite recipe IDs
 * @returns Boolean indicating if recipe is favorited
 */
export const isFavorited = (recipeId: string, favorites: Set<string>): boolean => {
  return favorites.has(recipeId);
};

/**
 * Toggle favorite status in database
 * @param recipeId - ID of recipe to toggle
 * @param isFavorited - Current favorite status
 * @returns New favorite status
 */
export const toggleFavoriteDatabase = async (
  recipeId: string,
  isFavorited: boolean
): Promise<boolean> => {
  if (isFavorited) {
    return await removeFromFavoritesDatabase(recipeId);
  } else {
    return await addToFavoritesDatabase(recipeId);
  }
};

/**
 * Bulk add recipes to favorites
 * @param recipeIds - Array of recipe IDs to add
 * @returns Number of successfully added recipes
 */
export const bulkAddToFavorites = async (recipeIds: string[]): Promise<number> => {
  let successCount = 0;
  for (const recipeId of recipeIds) {
    const success = await addToFavoritesDatabase(recipeId);
    if (success) successCount++;
  }
  console.log(`✓ Bulk added ${successCount}/${recipeIds.length} recipes`);
  return successCount;
};

/**
 * Bulk remove recipes from favorites
 * @param recipeIds - Array of recipe IDs to remove
 * @returns Number of successfully removed recipes
 */
export const bulkRemoveFromFavorites = async (recipeIds: string[]): Promise<number> => {
  let successCount = 0;
  for (const recipeId of recipeIds) {
    const success = await removeFromFavoritesDatabase(recipeId);
    if (success) successCount++;
  }
  console.log(`✓ Bulk removed ${successCount}/${recipeIds.length} recipes`);
  return successCount;
};

/**
 * Get cached favorites (for offline access)
 * @returns Cached favorites or empty array
 */
export const getCachedFavorites = async (): Promise<Favorite[]> => {
  try {
    const cached = await AsyncStorage.getItem(FAVORITES_CACHE_KEY);
    return cached ? JSON.parse(cached) : [];
  } catch (error) {
    console.error('Error reading cached favorites:', error);
    return [];
  }
};

/**
 * Clear favorites cache
 */
export const clearFavoritesCache = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(FAVORITES_CACHE_KEY);
    console.log('✓ Favorites cache cleared');
  } catch (error) {
    console.error('Error clearing favorites cache:', error);
  }
};

/**
 * Sync favorites between local state and database
 * Useful when user logs in or app resumes
 * @returns Array of favorite recipe IDs
 */
export const syncFavoritesWithDatabase = async (): Promise<string[]> => {
  try {
    const userData = await userApi.getMe();
    if (userData.success && userData.data?.favoriteRecipes) {
      const favoriteIds = userData.data.favoriteRecipes.map((recipe: any) => recipe._id || recipe);
      console.log(`✓ Synced ${favoriteIds.length} favorites from database`);
      return favoriteIds;
    }
    return [];
  } catch (error) {
    console.error('Error syncing favorites:', error);
    return [];
  }
};

export default {
  getFavoritesFromDatabase,
  addToFavoritesDatabase,
  removeFromFavoritesDatabase,
  isFavorited,
  toggleFavoriteDatabase,
  bulkAddToFavorites,
  bulkRemoveFromFavorites,
  getCachedFavorites,
  clearFavoritesCache,
  syncFavoritesWithDatabase,
};
