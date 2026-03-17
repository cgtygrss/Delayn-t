/**
 * Delayn't - Theme Context
 * 
 * Manages warm, emotionally consistent light/dark themes
 * Ensures the app feels safe and cozy in both modes
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightTheme, darkTheme } from '../theme/colors';

const THEME_STORAGE_KEY = '@delaynnt_theme';

export type ThemeMode = 'dark' | 'light';

export interface ThemeColors {
  // Backgrounds
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceSubtle: string;
  surfaceLight: string; // Legacy alias for surfaceSubtle
  card: string;
  cardPressed: string;
  
  // Text
  text: string;
  textSecondary: string;
  textTertiary: string;
  textMuted: string; // Legacy alias for textTertiary
  textInverse: string;
  
  // Primary
  primary: string;
  primaryLight: string;
  primaryLighter: string;
  
  // Accents
  secondary: string;
  accent: string;
  
  // Status
  success: string;
  warning: string;
  error: string;
  
  // UI Elements
  border: string;
  borderSubtle: string;
  divider: string;
  
  // Input
  inputBackground: string;
  inputBorder: string;
  placeholder: string;
  
  // Overlays
  overlay: string;
  overlayStrong: string;
  
  // Tab Bar
  tabBar: string;
  tabBarBorder: string;
  
  // Shadows
  shadowColor: string;
  shadowColorStrong: string;
}

interface ThemeContextType {
  theme: ThemeColors;
  themeMode: ThemeMode;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState(true);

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
    } finally {
      setIsLoading(false);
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

  // Prevent flash of wrong theme
  if (isLoading) {
    return null;
  }

  return (
    <ThemeContext.Provider value={{ theme, themeMode, isDark, toggleTheme, setThemeMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
