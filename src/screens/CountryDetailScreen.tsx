/**
 * Delayn't - Country Detail Screen
 * Shows detailed information about a country
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import * as Haptics from 'expo-haptics';
import { useTheme, ThemeColors } from '../context/ThemeContext';
import { Country, PlaceToVisit, FoodItem } from '../data/discoverData';

const { width } = Dimensions.get('window');

type TabType = 'overview' | 'places' | 'food' | 'tips';

const getPlaceTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    landmark: '#EF4444',
    nature: '#10B981',
    city: '#FFC233',
    beach: '#06B6D4',
    museum: '#FF6B35',
    historical: '#F59E0B',
  };
  return colors[type] || '#6B7280';
};

const getPlaceTypeEmoji = (type: string) => {
  const emojis: Record<string, string> = {
    landmark: '🏛️',
    nature: '🌲',
    city: '🏙️',
    beach: '🏖️',
    museum: '🖼️',
    historical: '🏰',
  };
  return emojis[type] || '📍';
};

// Tab Button Component
const TabButton = ({ title, isActive, onPress, theme }: { title: string; isActive: boolean; onPress: () => void; theme: ThemeColors }) => (
  <TouchableOpacity 
    style={[styles.tabButton, isActive && { backgroundColor: theme.primary }]} 
    onPress={onPress}
    activeOpacity={0.7}
  >
    <Text style={[styles.tabButtonText, { color: isActive ? '#FFFFFF' : theme.textTertiary }]}>{title}</Text>
  </TouchableOpacity>
);

// Place Card Component
const PlaceCard = ({ place, theme }: { place: PlaceToVisit; theme: ThemeColors }) => (
  <View style={[styles.placeCard, { backgroundColor: theme.card }]}>
    <View style={styles.placeHeader}>
      <View style={[styles.placeTypeBadge, { backgroundColor: getPlaceTypeColor(place.type) }]}>
        <Text style={styles.placeTypeEmoji}>{getPlaceTypeEmoji(place.type)}</Text>
        <Text style={styles.placeTypeText}>{place.type}</Text>
      </View>
    </View>
    <Text style={[styles.placeName, { color: theme.text }]}>{place.name}</Text>
    <Text style={[styles.placeDescription, { color: theme.textSecondary }]}>{place.description}</Text>
  </View>
);

// Food Card Component
const FoodCard = ({ food, theme }: { food: FoodItem; theme: ThemeColors }) => (
  <View style={[styles.foodCard, { backgroundColor: theme.card }]}>
    <View style={styles.foodHeader}>
      <Text style={[styles.foodName, { color: theme.text }]}>{food.name}</Text>
      {food.isVegetarian && (
        <View style={styles.vegBadge}>
          <Text style={styles.vegBadgeText}>🌱 Veg</Text>
        </View>
      )}
    </View>
    <Text style={[styles.foodDescription, { color: theme.textSecondary }]}>{food.description}</Text>
  </View>
);

// Info Row Component
const InfoRow = ({ emoji, label, value, theme }: { emoji: string; label: string; value: string; theme: ThemeColors }) => (
  <View style={[styles.infoRow, { backgroundColor: theme.card }]}>
    <Text style={styles.infoEmoji}>{emoji}</Text>
    <View style={styles.infoContent}>
      <Text style={[styles.infoLabel, { color: theme.textTertiary }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: theme.text }]}>{value}</Text>
    </View>
  </View>
);

const CountryDetailScreen = ({ route, navigation }: { route: any; navigation: any }) => {
  const { theme, isDark } = useTheme();
  const { country } = route.params as { country: Country };
  const [activeTab, setActiveTab] = useState<TabType>('overview');

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    navigation.goBack();
  };

  const renderOverview = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>About {country.name}</Text>
      <Text style={[styles.description, { color: theme.textSecondary }]}>{country.description}</Text>
      
      <View style={styles.infoGrid}>
        <InfoRow emoji="🏛️" label="Capital" value={country.capital} theme={theme} />
        <InfoRow emoji="🗣️" label="Language" value={country.language} theme={theme} />
        <InfoRow emoji="💵" label="Currency" value={country.currency} theme={theme} />
        <InfoRow emoji="🗓️" label="Best Time" value={country.bestTimeToVisit} theme={theme} />
        <InfoRow emoji="💰" label="Budget/Day" value={country.averageBudget} theme={theme} />
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text, marginTop: 24 }]}>🌟 Famous For</Text>
      <View style={styles.famousList}>
        {country.famousFor.map((item, index) => (
          <View key={index} style={[styles.famousItem, { backgroundColor: theme.card }]}>
            <Text style={[styles.famousText, { color: theme.text }]}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );

  const renderPlaces = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>📍 Places to Visit</Text>
      <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>Must-see destinations in {country.name}</Text>
      {country.placesToVisit.map((place, index) => (
        <PlaceCard key={index} place={place} theme={theme} />
      ))}
    </View>
  );

  const renderFood = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>🍽️ Foods to Try</Text>
      <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>Taste the flavors of {country.name}</Text>
      {country.foodsToTry.map((food, index) => (
        <FoodCard key={index} food={food} theme={theme} />
      ))}
    </View>
  );

  const renderTips = () => (
    <View style={styles.tabContent}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>💡 Cultural Tips</Text>
      <Text style={[styles.sectionSubtitle, { color: theme.textSecondary }]}>Know before you go</Text>
      {country.culturalTips.map((tip, index) => (
        <View key={index} style={[styles.tipCard, { backgroundColor: theme.card }]}>
          <Text style={styles.tipNumber}>{index + 1}</Text>
          <Text style={[styles.tipText, { color: theme.text }]}>{tip}</Text>
        </View>
      ))}
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]} edges={['top']}>
      <StatusBar style={isDark ? "light" : "dark"} />
      
      {/* Header */}
      <LinearGradient colors={['#f093fb', '#f5576c']} style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.flag}>{country.flag}</Text>
        <Text style={styles.countryName}>{country.name}</Text>
        <Text style={styles.countryCapital}>Capital: {country.capital}</Text>
      </LinearGradient>

      {/* Tab Bar */}
      <View style={[styles.tabBar, { backgroundColor: theme.surfaceSubtle }]}>
        <TabButton title="Overview" isActive={activeTab === 'overview'} onPress={() => setActiveTab('overview')} theme={theme} />
        <TabButton title="Places" isActive={activeTab === 'places'} onPress={() => setActiveTab('places')} theme={theme} />
        <TabButton title="Food" isActive={activeTab === 'food'} onPress={() => setActiveTab('food')} theme={theme} />
        <TabButton title="Tips" isActive={activeTab === 'tips'} onPress={() => setActiveTab('tips')} theme={theme} />
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'places' && renderPlaces()}
        {activeTab === 'food' && renderFood()}
        {activeTab === 'tips' && renderTips()}
        <View style={styles.bottomPadding} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingVertical: 24, alignItems: 'center' },
  backButton: { position: 'absolute', left: 20, top: 24 },
  backButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  flag: { fontSize: 64, marginBottom: 8 },
  countryName: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF' },
  countryCapital: { fontSize: 14, color: 'rgba(255,255,255,0.8)', marginTop: 4 },
  tabBar: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  tabButton: { flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: 'center' },
  tabButtonText: { fontSize: 13, fontWeight: '600' },
  scrollView: { flex: 1 },
  tabContent: { padding: 20 },
  sectionTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  sectionSubtitle: { fontSize: 14, marginBottom: 16 },
  description: { fontSize: 15, lineHeight: 24, marginBottom: 20 },
  infoGrid: { gap: 10 },
  infoRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 12 },
  infoEmoji: { fontSize: 24, marginRight: 12 },
  infoContent: { flex: 1 },
  infoLabel: { fontSize: 12, marginBottom: 2 },
  infoValue: { fontSize: 15, fontWeight: '600' },
  famousList: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  famousItem: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: 20 },
  famousText: { fontSize: 13, fontWeight: '500' },
  placeCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  placeHeader: { flexDirection: 'row', marginBottom: 8 },
  placeTypeBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  placeTypeEmoji: { fontSize: 14, marginRight: 4 },
  placeTypeText: { fontSize: 11, color: '#FFFFFF', fontWeight: '600', textTransform: 'capitalize' },
  placeName: { fontSize: 18, fontWeight: 'bold', marginBottom: 6 },
  placeDescription: { fontSize: 14, lineHeight: 20 },
  foodCard: { borderRadius: 16, padding: 16, marginBottom: 12 },
  foodHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  foodName: { fontSize: 17, fontWeight: 'bold' },
  vegBadge: { backgroundColor: '#10B981', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  vegBadgeText: { fontSize: 11, color: '#FFFFFF', fontWeight: '600' },
  foodDescription: { fontSize: 14, lineHeight: 20 },
  tipCard: { flexDirection: 'row', alignItems: 'flex-start', padding: 16, borderRadius: 12, marginBottom: 10 },
  tipNumber: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#f093fb', color: '#FFFFFF', fontSize: 14, fontWeight: 'bold', textAlign: 'center', lineHeight: 28, marginRight: 12 },
  tipText: { flex: 1, fontSize: 14, lineHeight: 22 },
  bottomPadding: { height: 40 },
});

export default CountryDetailScreen;
