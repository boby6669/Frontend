import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  FlatList,
  TextInput,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/constants/config';
import { ThemedText } from '@/components/globals/ThemedText';
import { recipeApi } from '@/utils/api';

export default function HomeScreen() {
  const [recipes, setRecipes] = useState<any[]>([]);
  const [filteredRecipes, setFilteredRecipes] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    loadRecipes();
  }, []);

  const loadRecipes = async () => {
    try {
      const response = await recipeApi.getRecipes({ limit: 30 });
      if (response.success) {
        setRecipes(response.data.recipes);
        setFilteredRecipes(response.data.recipes);
      }
    } catch (error) {
      console.error('Error loading recipes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    if (text.trim() === '') {
      setFilteredRecipes(recipes);
    } else {
      const filtered = recipes.filter((recipe) =>
        recipe.name.toLowerCase().includes(text.toLowerCase()) ||
        recipe.cuisine.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredRecipes(filtered);
    }
  };

  const categories = [
    { id: '1', name: 'Offers', icon: 'pricetag' },
    { id: '2', name: 'Quick Bites', icon: 'flash' },
    { id: '3', name: 'Biryani', icon: 'restaurant' },
    { id: '4', name: 'Vouchers', icon: 'ticket' },
    { id: '5', name: 'Desserts', icon: 'ice-cream' },
  ];

  const bannerData = [
    {
      id: '1',
      title: 'Flat 30% Off',
      subtitle: 'On your first 3 orders',
      discount: '30%',
      color: COLORS.primary,
    },
    {
      id: '2',
      title: 'Save 30%',
      subtitle: 'Flash Deals - Limited time',
      discount: '30%',
      color: '#E8F5E9',
    },
  ];

  const renderBanner = ({ item }: any) => (
    <View style={[styles.bannerCard, { backgroundColor: item.color }]}>
      <View style={styles.bannerContent}>
        <ThemedText style={styles.bannerTitle}>{item.title}</ThemedText>
        <ThemedText style={styles.bannerSubtitle}>{item.subtitle}</ThemedText>
        <TouchableOpacity style={styles.orderButton}>
          <ThemedText style={styles.orderButtonText}>Order now</ThemedText>
        </TouchableOpacity>
      </View>
      <View style={styles.bannerDiscount}>
        <ThemedText style={styles.discountText}>{item.discount}</ThemedText>
      </View>
    </View>
  );

  const renderCategory = ({ item }: any) => (
    <TouchableOpacity style={styles.categoryItem}>
      <View style={styles.categoryIcon}>
        <Ionicons name={item.icon as any} size={24} color={COLORS.primary} />
      </View>
      <ThemedText style={styles.categoryName}>{item.name}</ThemedText>
    </TouchableOpacity>
  );

  const renderRecipeCard = ({ item }: any) => (
    <TouchableOpacity
      style={styles.recipeCard}
      onPress={() => router.push(`/recipe/${item._id}`)}
    >
      <View style={styles.recipeImageContainer}>
        <Image source={{ uri: item.image }} style={styles.recipeImage} />
        <View style={styles.discountBadge}>
          <ThemedText style={styles.discountBadgeText}>Up to 20% Off</ThemedText>
        </View>
      </View>
      <View style={styles.recipeCardInfo}>
        <ThemedText style={styles.recipeCardName} numberOfLines={1}>
          {item.name}
        </ThemedText>
        <ThemedText style={styles.recipeCuisine}>{item.cuisine}</ThemedText>
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={12} color="#FFB800" />
          <ThemedText style={styles.ratingText}>
            {item.rating?.toFixed(1) || '4.5'} ({item.reviews || 25})
          </ThemedText>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.hamburger}
          onPress={() => setMenuOpen(!menuOpen)}
        >
          <Ionicons name={menuOpen ? "close" : "menu"} size={22} color="#FFFFFF" />
        </TouchableOpacity>

        <View style={styles.logoSection}>
          <ThemedText style={styles.logoText}>Recipe</ThemedText>
          <ThemedText style={styles.logoSubText}>Book</ThemedText>
        </View>

        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="search" size={19} color="#FFFFFF" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="heart-outline" size={19} color="#FFFFFF" />
            <View style={styles.badge}>
              <ThemedText style={styles.badgeText}>3</ThemedText>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {menuOpen && (
        <View style={styles.dropdownMenu}>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="home" size={18} color={COLORS.primary} />
            <ThemedText style={styles.menuItemText}>Home</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="heart" size={18} color={COLORS.primary} />
            <ThemedText style={styles.menuItemText}>Favorites</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="person" size={18} color={COLORS.primary} />
            <ThemedText style={styles.menuItemText}>Profile</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="settings" size={18} color={COLORS.primary} />
            <ThemedText style={styles.menuItemText}>Settings</ThemedText>
          </TouchableOpacity>
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="log-out" size={18} color="#FF6B6B" />
            <ThemedText style={[styles.menuItemText, { color: '#FF6B6B' }]}>Logout</ThemedText>
          </TouchableOpacity>
        </View>
      )}

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.searchContainer}>
          <Ionicons
            name="search"
            size={18}
            color={COLORS.textLight}
            style={styles.searchIcon}
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search food or restaurant"
            placeholderTextColor={COLORS.textLight}
            value={searchQuery}
            onChangeText={handleSearch}
          />
        </View>

        <FlatList
          data={bannerData}
          renderItem={renderBanner}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          style={styles.bannerList}
          contentContainerStyle={styles.bannerContent}
        />

        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>Quick Order</ThemedText>
        </View>
        <FlatList
          data={categories}
          renderItem={renderCategory}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          style={styles.categoryList}
          contentContainerStyle={{ paddingHorizontal: 10 }}
        />

        <View style={styles.sectionHeader}>
          <ThemedText style={styles.sectionTitle}>🚀 Fast delivery</ThemedText>
          <TouchableOpacity>
            <ThemedText style={styles.seeAllText}>See all</ThemedText>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ThemedText>Loading recipes...</ThemedText>
          </View>
        ) : (
          <FlatList
            data={filteredRecipes}
            renderItem={renderRecipeCard}
            keyExtractor={(item) => item._id}
            numColumns={2}
            scrollEnabled={false}
            contentContainerStyle={styles.recipeGrid}
            columnWrapperStyle={styles.columnWrapper}
          />
        )}
      </ScrollView>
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
    paddingHorizontal: 15,
    paddingTop: 35,
    paddingBottom: 12,
    backgroundColor: COLORS.primary,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  hamburger: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  logoSection: {
    alignItems: 'center',
    flex: 1,
    marginLeft: 10,
  },
  logoText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  logoSubText: {
    fontSize: 9,
    color: '#FFFFFF',
    opacity: 0.8,
    marginTop: -1,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 10,
  },
  iconButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#FF6B6B',
    borderRadius: 8,
    width: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  badgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dropdownMenu: {
    backgroundColor: '#FFFFFF',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
    gap: 12,
  },
  menuItemText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text,
  },
  scrollContent: {
    paddingBottom: 30,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 15,
    marginTop: 15,
    marginBottom: 15,
    paddingHorizontal: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 10,
    height: 45,
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: COLORS.text,
  },
  bannerList: {
    marginBottom: 20,
  },
  bannerContent: {
    paddingHorizontal: 10,
  },
  bannerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 5,
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderRadius: 12,
    width: 300,
    height: 120,
  },
  bannerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 12,
    color: '#FFFFFF',
    opacity: 0.9,
    marginBottom: 8,
  },
  orderButton: {
    backgroundColor: '#BFFF00',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  orderButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
  },
  bannerDiscount: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  discountText: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAllText: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
  },
  categoryList: {
    marginBottom: 15,
  },
  categoryItem: {
    alignItems: 'center',
    marginHorizontal: 8,
  },
  categoryIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.text,
    textAlign: 'center',
  },
  loadingContainer: {
    paddingVertical: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  recipeGrid: {
    paddingHorizontal: 5,
  },
  columnWrapper: {
    justifyContent: 'space-between',
    marginHorizontal: 5,
    marginBottom: 12,
  },
  recipeCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    marginHorizontal: 5,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  recipeImageContainer: {
    position: 'relative',
    backgroundColor: '#F0F0F0',
    height: 140,
  },
  recipeImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  discountBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: '#FFD700',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  discountBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#000000',
  },
  recipeCardInfo: {
    padding: 10,
  },
  recipeCardName: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
  },
  recipeCuisine: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 3,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 3,
  },
  ratingText: {
    fontSize: 10,
    color: COLORS.textLight,
  },
});
