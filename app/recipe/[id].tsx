import React, { useEffect, useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/config';
import { ThemedText } from '@/components/globals/ThemedText';
import { recipeApi, userApi } from '@/utils/api';

const { width } = Dimensions.get('window');

export default function RecipeDetailScreen() {
  const { id } = useLocalSearchParams();
  const [recipe, setRecipe] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (id) {
      loadRecipe();
      checkIfFavorite();
    }
  }, [id]);

  const checkIfFavorite = async () => {
    try {
      const userData = await userApi.getMe();
      if (userData.success && userData.data?.favoriteRecipes) {
        const isFav = userData.data.favoriteRecipes.some((r: any) => 
          (r._id || r) === id
        );
        setIsFavorite(isFav);
      }
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const loadRecipe = async () => {
    try {
      const response = await recipeApi.getRecipe(id as string);
      if (response.success) {
        setRecipe(response.data);
      }
    } catch (error) {
      console.error('Error loading recipe:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleFavorite = async () => {
    try {
      if (isFavorite) {
        const response = await userApi.removeFavorite(id as string);
        if (response.success) {
          console.log('✅ Removed from favorites');
          setIsFavorite(false);
        }
      } else {
        const response = await userApi.addFavorite(id as string);
        if (response.success) {
          console.log('✅ Added to favorites');
          setIsFavorite(true);
        }
      }
    } catch (error: any) {
      if (error.message?.includes('already in favorites')) {
        console.log('⚠️ Recipe already favorited, updating state...');
        setIsFavorite(true);
      } else if (error.message?.includes('not in favorites')) {
        console.log('⚠️ Recipe not in favorites, updating state...');
        setIsFavorite(false);
      } else {
        console.error('Error toggling favorite:', error);
      }
    }
  };

  if (loading || !recipe) {
    return (
      <View style={styles.loadingContainer}>
        <ThemedText>Loading recipe...</ThemedText>
      </View>
    );
  }

  const nutrition = {
    calories: recipe.caloriesPerServing || 213,
    fat: 12,
    carbs: 34,
    protein: 14,
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.searchButton}>
          <Ionicons name="search" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.imageContainer}>
          <Image source={{ uri: recipe.image }} style={styles.recipeImage} />
        </View>

        <View style={styles.infoSection}>
          <ThemedText style={styles.category}>{recipe.cuisine}</ThemedText>
          <ThemedText style={styles.recipeName}>{recipe.name}</ThemedText>
          <ThemedText style={styles.description} numberOfLines={3}>
            {recipe.instructions[0] || 'Delicious recipe made with fresh ingredients.'}
          </ThemedText>

          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>{recipe.reviewCount || 1032}</ThemedText>
              <ThemedText style={styles.statLabel}>Views</ThemedText>
            </View>
            <View style={styles.statItem}>
              <ThemedText style={styles.statValue}>{recipe.reviewCount || 967}</ThemedText>
              <ThemedText style={styles.statLabel}>Favourites</ThemedText>
            </View>
            <View style={styles.statItem}>
              <View style={styles.ratingContainer}>
                <Ionicons name="star" size={16} color={COLORS.star} />
                <ThemedText style={styles.statValue}> {recipe.rating}</ThemedText>
              </View>
              <ThemedText style={styles.statLabel}>Ratings</ThemedText>
            </View>
          </View>

          {/* Nutrition */}
          <ThemedText style={styles.sectionTitle}>Nutrition</ThemedText>
          <View style={styles.nutritionContainer}>
            <View style={styles.nutritionItem}>
              <View style={[styles.nutritionCircle, { borderColor: COLORS.cal }]}>
                <ThemedText style={styles.nutritionValue}>{nutrition.calories}</ThemedText>
              </View>
              <ThemedText style={styles.nutritionLabel}>Cal</ThemedText>
            </View>
            <View style={styles.nutritionItem}>
              <View style={[styles.nutritionCircle, { borderColor: COLORS.fat }]}>
                <ThemedText style={styles.nutritionValue}>{nutrition.fat}</ThemedText>
              </View>
              <ThemedText style={styles.nutritionLabel}>Fat</ThemedText>
            </View>
            <View style={styles.nutritionItem}>
              <View style={[styles.nutritionCircle, { borderColor: COLORS.carbs }]}>
                <ThemedText style={styles.nutritionValue}>{nutrition.carbs}</ThemedText>
              </View>
              <ThemedText style={styles.nutritionLabel}>Carbs</ThemedText>
            </View>
            <View style={styles.nutritionItem}>
              <View style={[styles.nutritionCircle, { borderColor: COLORS.protein }]}>
                <ThemedText style={styles.nutritionValue}>{nutrition.protein}</ThemedText>
              </View>
              <ThemedText style={styles.nutritionLabel}>Prot</ThemedText>
            </View>
          </View>

          {/* Main Ingredients */}
          <ThemedText style={styles.sectionTitle}>Main Ingredients</ThemedText>
          <View style={styles.ingredientsContainer}>
            {recipe.ingredients.slice(0, 6).map((ingredient: string, index: number) => (
              <View key={index} style={styles.ingredientChip}>
                <ThemedText style={styles.ingredientText}>{ingredient}</ThemedText>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Add to Favorites Button */}
      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.addButton} onPress={toggleFavorite}>
          <Ionicons
            name={isFavorite ? 'heart' : 'heart-outline'}
            size={24}
            color="#FFFFFF"
          />
          <ThemedText style={styles.addButtonText}>
            {isFavorite ? 'Remove from Fav' : 'Add to Fav'}
          </ThemedText>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 10,
  },
  backButton: {
    padding: 5,
  },
  searchButton: {
    padding: 5,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    paddingTop: 80,
    paddingBottom: 100,
  },
  imageContainer: {
    width: width,
    height: width * 0.8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeImage: {
    width: '90%',
    height: '90%',
    borderRadius: 20,
  },
  infoSection: {
    padding: 20,
  },
  category: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 5,
  },
  recipeName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: COLORS.textLight,
    lineHeight: 20,
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 5,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 15,
  },
  nutritionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 30,
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 5,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  nutritionValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  nutritionLabel: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  ingredientsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  ingredientChip: {
    backgroundColor: COLORS.card,
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ingredientText: {
    fontSize: 12,
    color: COLORS.text,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  addButton: {
    backgroundColor: COLORS.accent,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 25,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});
