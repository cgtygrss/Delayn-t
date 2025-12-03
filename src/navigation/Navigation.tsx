/**
 * Delayn't - Main Navigation
 */

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import {
  HomeScreen,
  AddGoalScreen,
  GoalDetailScreen,
  AllGoalsScreen,
} from '../screens';
import { Colors, Shadows } from '../theme';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Custom Tab Bar Icon with gradient for active state
const TabIcon = ({ 
  name, 
  focused, 
  size 
}: { 
  name: string; 
  focused: boolean; 
  size: number;
}) => {
  if (focused) {
    return (
      <View style={styles.activeIconContainer}>
        <LinearGradient
          colors={[Colors.primary[500], Colors.secondary[500]]}
          style={styles.activeIconBackground}
        >
          <Ionicons name={name as any} size={size} color="#FFF" />
        </LinearGradient>
      </View>
    );
  }
  return <Ionicons name={name as any} size={size} color={Colors.neutral[400]} />;
};

// Tab Navigator
const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarShowLabel: true,
        tabBarActiveTintColor: Colors.primary[500],
        tabBarInactiveTintColor: Colors.neutral[400],
        tabBarLabelStyle: styles.tabBarLabel,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused, size }) => (
            <TabIcon name={focused ? 'home' : 'home-outline'} focused={focused} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Goals"
        component={AllGoalsScreen}
        options={{
          tabBarIcon: ({ focused, size }) => (
            <TabIcon name={focused ? 'list' : 'list-outline'} focused={focused} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Add"
        component={AddGoalScreen}
        options={{
          tabBarIcon: ({ focused, size }) => (
            <View style={styles.addTabButton}>
              <LinearGradient
                colors={[Colors.primary[500], Colors.secondary[500]]}
                style={styles.addTabGradient}
              >
                <Ionicons name="add" size={28} color="#FFF" />
              </LinearGradient>
            </View>
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tab.Screen
        name="Stats"
        component={HomeScreen} // Placeholder - can be separate stats screen
        options={{
          tabBarIcon: ({ focused, size }) => (
            <TabIcon name={focused ? 'stats-chart' : 'stats-chart-outline'} focused={focused} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="Profile"
        component={HomeScreen} // Placeholder - can be separate profile screen
        options={{
          tabBarIcon: ({ focused, size }) => (
            <TabIcon name={focused ? 'person' : 'person-outline'} focused={focused} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

// Main Stack Navigator
export const Navigation = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: Colors.background.light },
        }}
      >
        <Stack.Screen name="Main" component={TabNavigator} />
        <Stack.Screen 
          name="GoalDetail" 
          component={GoalDetailScreen}
          options={{
            presentation: 'card',
          }}
        />
        <Stack.Screen 
          name="AddGoal" 
          component={AddGoalScreen}
          options={{
            presentation: 'modal',
          }}
        />
        <Stack.Screen name="AllGoals" component={AllGoalsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    backgroundColor: Colors.background.card,
    borderTopWidth: 0,
    height: 85,
    paddingTop: 10,
    paddingBottom: 25,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    ...Shadows.lg,
  },
  tabBarLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  activeIconContainer: {
    marginBottom: 4,
  },
  activeIconBackground: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.glow,
  },
  addTabButton: {
    marginBottom: 20,
  },
  addTabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    ...Shadows.xl,
  },
});

export default Navigation;
