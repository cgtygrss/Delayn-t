/**
 * Delayn't - Theme Context
 * Manages dark/light theme switching across the app
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_STORAGE_KEY = '@delaynnt_theme';

// Theme Types
export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  // Backgrounds
  background: string;
  surface: string;
  surfaceLight: string;
  card: string;
  
  // Text
  text: string;
  textSecondary: string;
  textMuted: string;
  
  // Primary colors (stay the same)
  primary: string;
  primaryLight: string;
  secondary: string;
  accent: string;
  
  // Status colors
  success: string;
  warning: string;
  error: string;
  
  // UI Elements
  border: string;
  tabBar: string;
  tabBarBorder: string;
  inputBackground: string;
  placeholder: string;
  
  // Overlays
  overlay: string;
}

// Dark Theme - Refined & Brighter (less harsh)
export const darkTheme: ThemeColors = {
  background: '#121218',
  surface: '#1C1C24',
  surfaceLight: '#282832',
  card: '#1E1E28',
  
  text: '#FAFAFA',
  textSecondary: '#B8B8C0',
  textMuted: '#7C7C88',
  
  primary: '#FF6B35',
  primaryLight: 'rgba(255, 107, 53, 0.18)',
  secondary: '#FF4D7D',
  accent: '#FFC233',
  
  success: '#10B981',
  warning: '#FFC233',
  error: '#EF4444',
  
  border: '#363642',
  tabBar: '#15151C',
  tabBarBorder: '#282832',
  inputBackground: '#1E1E28',
  placeholder: '#7C7C88',
  
  overlay: 'rgba(0, 0, 0, 0.85)',
};

// Light Theme
export const lightTheme: ThemeColors = {
  background: '#F8FAFC',
  surface: '#FFFFFF',
  surfaceLight: '#F1F5F9',
  card: '#FFFFFF',
  
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  
  primary: '#FF6B35',
  primaryLight: 'rgba(255, 107, 53, 0.1)',
  secondary: '#FF4D7D',
  accent: '#FFC233',
  
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  
  border: '#E2E8F0',
  tabBar: '#FFFFFF',
  tabBarBorder: '#E2E8F0',
  inputBackground: '#F1F5F9',
  placeholder: '#94A3B8',
  
  overlay: 'rgba(0, 0, 0, 0.5)',
};

// Theme Context Type
interface ThemeContextType {
  theme: ThemeColors;
  themeMode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

// Create Context
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Theme Provider Component
export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('dark');

  // Load saved theme on mount
  useEffect(() => {
    loadSavedTheme();
  }, []);

  const loadSavedTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'light' || savedTheme === 'dark') {
        setThemeModeState(savedTheme);
      }
    } catch (error) {
      console.error('Error loading theme:', error);
    }
  };

  const setThemeMode = async (mode: ThemeMode) => {
    try {
      await AsyncStorage.setItem(THEME_STORAGE_KEY, mode);
      setThemeModeState(mode);
    } catch (error) {
      console.error('Error saving theme:', error);
    }
  };

  const toggleTheme = () => {
    const newMode = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(newMode);
  };

  const theme = themeMode === 'dark' ? darkTheme : lightTheme;
  const isDark = themeMode === 'dark';

  return (
    <ThemeContext.Provider value={{ theme, themeMode, isDark, toggleTheme, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
