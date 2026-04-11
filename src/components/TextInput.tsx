/**
 * Delayn't - Text Input Component
 */

import React, { useState } from 'react';
import {
  View,
  TextInput as RNTextInput,
  Text,
  StyleSheet,
  TextInputProps as RNTextInputProps,
  ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, BorderRadius, Spacing, Layout } from '../theme';

interface TextInputProps extends RNTextInputProps {
  label?: string;
  error?: string;
  icon?: keyof typeof Ionicons.glyphMap;
  containerStyle?: ViewStyle;
}

export const TextInput: React.FC<TextInputProps> = ({
  label,
  error,
  icon,
  containerStyle,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const currentLength = typeof props.value === 'string' ? props.value.length : 0;
  const maxLength = props.maxLength;
  const showCounter = maxLength !== undefined && currentLength >= maxLength - 10;

  return (
    <View style={[styles.container, containerStyle]}>
      {label && <Text style={styles.label}>{label}</Text>}

      <View
        style={[
          styles.inputContainer,
          isFocused ? styles.inputFocused : null,
          error ? styles.inputError : null,
        ]}
      >
        {icon && (
          <Ionicons
            name={icon}
            size={20}
            color={isFocused ? Colors.primary[500] : Colors.neutral[400]}
            style={styles.icon}
          />
        )}
        <RNTextInput
          {...props}
          style={[styles.input, props.style]}
          placeholderTextColor={Colors.neutral[400]}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
        />
      </View>

      {error && <Text style={styles.error}>{error}</Text>}
      {showCounter && !error && (
        <Text style={[styles.counter, currentLength >= maxLength! && styles.counterAtLimit]}>
          {currentLength}/{maxLength}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.base,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text.primary,
    marginBottom: Spacing.xs,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.neutral[100],
    borderRadius: BorderRadius.md,
    borderWidth: 2,
    borderColor: 'transparent',
    height: Layout.inputHeight.base,
    paddingHorizontal: Spacing.base,
  },
  inputFocused: {
    borderColor: Colors.primary[500],
    backgroundColor: Colors.background.card,
  },
  inputError: {
    borderColor: Colors.error[500],
  },
  icon: {
    marginRight: Spacing.sm,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: Colors.text.primary,
    height: '100%',
  },
  error: {
    fontSize: 12,
    color: Colors.error[500],
    marginTop: Spacing.xs,
  },
  counter: {
    fontSize: 11,
    color: Colors.neutral[400],
    textAlign: 'right',
    marginTop: 4,
  },
  counterAtLimit: {
    color: Colors.error[500],
  },
});

export default TextInput;
