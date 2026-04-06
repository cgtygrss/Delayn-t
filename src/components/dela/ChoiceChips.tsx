import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { DelaChoice } from '../../data/delaScript';

interface ChoiceChipsProps {
  choices: DelaChoice[];
  onSelect: (choice: DelaChoice) => void;
  disabled?: boolean;
  selectedId?: string;
}

export default function ChoiceChips({
  choices,
  onSelect,
  disabled = false,
  selectedId,
}: ChoiceChipsProps) {
  const handlePress = async (choice: DelaChoice) => {
    if (disabled) return;
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    } catch {
      // Haptics may not be available on all devices
    }
    onSelect(choice);
  };

  return (
    <View style={styles.container}>
      {choices.map((choice, index) => {
        const isSelected = choice.id === selectedId;
        const isUnselectedAndDisabled = disabled && !isSelected;

        return (
          <Animated.View
            key={choice.id}
            entering={FadeInDown.delay(index * 80)}
          >
            <TouchableOpacity
              style={[
                styles.chip,
                isSelected ? styles.chipSelected : styles.chipUnselected,
                isUnselectedAndDisabled && styles.chipDisabled,
              ]}
              onPress={() => handlePress(choice)}
              disabled={disabled}
              activeOpacity={0.7}
            >
              <Text style={styles.emoji}>{choice.emoji}</Text>
              <Text
                style={[
                  styles.label,
                  isSelected && styles.labelSelected,
                ]}
              >
                {choice.label}
              </Text>
            </TouchableOpacity>
          </Animated.View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 52,
    marginBottom: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 6,
    borderWidth: 1,
  },
  chipSelected: {
    backgroundColor: '#F47B64',
    borderColor: '#F47B64',
  },
  chipUnselected: {
    backgroundColor: '#1E293B',
    borderColor: '#334155',
  },
  chipDisabled: {
    opacity: 0.4,
  },
  emoji: {
    fontSize: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#E2E8F0',
  },
  labelSelected: {
    color: '#FFFFFF',
  },
});
