/**
 * Delayn't - Motivational Quote Card
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, BorderRadius, Shadows, Spacing } from '../theme';

const { width } = Dimensions.get('window');

export interface Quote {
  id: string;
  text: string;
  author: string;
  category?: string;
}

interface QuoteCardProps {
  quote: Quote;
}

export const QuoteCard: React.FC<QuoteCardProps> = ({ quote }) => {
  return (
    <LinearGradient
      colors={[Colors.primary[500], Colors.secondary[500], Colors.accent[500]]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, Shadows.xl]}
    >
      <View style={styles.quoteIconContainer}>
        <Ionicons name="chatbubble-ellipses" size={32} color="rgba(255,255,255,0.3)" />
      </View>
      
      <Text style={styles.quoteText}>"{quote.text}"</Text>
      <Text style={styles.authorText}>— {quote.author}</Text>
      
      <View style={styles.decorativeLine} />
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  card: {
    width: width - 40,
    height: 140, // Fixed height for consistency
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginVertical: Spacing.md,
    position: 'relative',
    overflow: 'hidden',
    justifyContent: 'center', // Center content vertically
  },
  quoteIconContainer: {
    position: 'absolute',
    top: Spacing.md,
    right: Spacing.md,
  },
  quoteText: {
    fontSize: 18, // Slightly smaller
    fontWeight: '300',
    fontStyle: 'italic',
    color: '#FFF',
    lineHeight: 26,
    marginBottom: Spacing.sm,
    maxHeight: 80, // Prevent too much text
  },
  authorText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'right',
  },
  decorativeLine: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
});

export default QuoteCard;
