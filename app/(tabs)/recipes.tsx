import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Image,
  RefreshControl,
} from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/config';
import { ThemedText } from '@/components/globals/ThemedText';
import { recipeApi, userApi } from '@/utils/api';

export default function HomeScreen() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadRecipes();
    loadFavorites();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      loadFavorites();
    }, [])
  );

  const loadRecipes = async () => {
    try {
      const response = await recipeApi.getRecipes({ limit: 20 });
      if (response.success) {
        setRecipes(response.data.recipes);
      }
    } catch (error) {
      console.error('Error loading recipes:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const userData = await userApi.getMe();
      if (userData.success && userData.data?.favoriteRecipes) {
        const favoriteIds = userData.data.favoriteRecipes.map((r: any) => r._id || r);
        setFavorites(new Set(favoriteIds));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadRecipes();
    loadFavorites();
  };

  const toggleFavorite = async (recipeId: string) => {
    const isFavorite = favorites.has(recipeId);
    try {
      if (isFavorite) {
        const response = await userApi.removeFavorite(recipeId);
        if (response.success) {
          setFavorites((prev) => {
            const newSet = new Set(prev);
            newSet.delete(recipeId);
            return newSet;
          });
        }
      } else {
        const response = await userApi.addFavorite(recipeId);
        if (response.success) {
          setFavorites((prev) => new Set(prev).add(recipeId));
        }
      }
    } catch (error: any) {
      if (error.message?.includes('already in favorites')) {
        console.log('⚠️ Recipe already favorited, syncing state...');
        setFavorites((prev) => new Set(prev).add(recipeId));
      } else if (error.message?.includes('not in favorites')) {
        console.log('⚠️ Recipe not in favorites, syncing state...');
        setFavorites((prev) => {
          const newSet = new Set(prev);
          newSet.delete(recipeId);
          return newSet;
        });
      } else {
        console.error('Error toggling favorite:', error);
      }
    }
  };

  const renderRecipeCard = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.recipeCard}
      onPress={() => router.push(`/recipe/${item._id}`)}
    >
      <View style={styles.imageContainer}>
        <Image source={{ uri: item.image }} style={styles.recipeImage} />
        <TouchableOpacity
          style={styles.favoriteButton}
          onPress={() => toggleFavorite(item._id)}
        >
          <Ionicons
            name={favorites.has(item._id) ? 'heart' : 'heart-outline'}
            size={20}
            color={favorites.has(item._id) ? COLORS.accent : COLORS.textLight}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.recipeInfo}>
        <ThemedText style={styles.recipeName} numberOfLines={1}>
          {item.name}
        </ThemedText>
        <ThemedText style={styles.recipePrice}>
          ${(Math.random() * 20 + 5).toFixed(2)}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.menuButton}>
          <Ionicons name="menu" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <ThemedText style={styles.headerTitle}>Recipe Book</ThemedText>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.loadingContainer}>
          <ThemedText>Loading recipes...</ThemedText>
        </View>
      ) : (
        <FlatList
          data={recipes}
          renderItem={renderRecipeCard}
          keyExtractor={(item) => item._id}
          numColumns={2}
          contentContainerStyle={styles.recipeGrid}
          columnWrapperStyle={styles.columnWrapper}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        />
      )}

      <TouchableOpacity
        style={styles.fabButton}
        onPress={() => router.push('/favorites')}
      >
        <Ionicons name="heart" size={24} color="#FFFFFF" />
        <ThemedText style={styles.fabText}>View Fav</ThemedText>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  menuButton: {
    padding: 5,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  searchButton: {
    padding: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeGrid: {
    padding: 15,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  recipeCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 15,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 150,
  },
  recipeImage: {
    width: '100%',
    height: '100%',
  },
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 20,
    padding: 8,
  },
  recipeInfo: {
    padding: 12,
    alignItems: 'center',
  },
  recipeName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 5,
    textAlign: 'center',
  },
  recipePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  fabButton: {
    position: 'absolute',
    bottom: 30,
    alignSelf: 'center',
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 15,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  fabText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});
