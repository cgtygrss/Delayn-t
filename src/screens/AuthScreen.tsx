/**
 * Authentication Screen
 * 
 * Beautiful login/signup screen with:
 * - Email & Password
 * - Google Sign-In
 * - Guest Mode
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

type AuthMode = 'login' | 'signup' | 'forgot';

const AuthScreen: React.FC = () => {
  const { signIn, signUp, resetPassword, continueAsGuest, isLoading } = useAuth();
  const { theme, isDark, toggleTheme } = useTheme();
  
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');

  const colors = {
    background: isDark ? '#0F0F0F' : '#F8FAFC',
    card: isDark ? '#1A1A1A' : '#FFFFFF',
    text: isDark ? '#FFFFFF' : '#1E293B',
    textSecondary: isDark ? '#A0A0A0' : '#64748B',
    border: isDark ? '#333333' : '#E2E8F0',
    input: isDark ? '#252525' : '#F1F5F9',
    error: '#EF4444',
  };

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    setError('');
    const result = await signIn(email.trim(), password);
    if (!result.success && result.error) {
      setError(result.error);
    }
  };

  const handleSignUp = async () => {
    if (!email || !password || !displayName) {
      setError('Please fill in all fields');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    setError('');
    const result = await signUp(email.trim(), password, displayName.trim());
    if (!result.success && result.error) {
      setError(result.error);
    }
  };

  const handleForgotPassword = async () => {
    if (!email) {
      setError('Please enter your email address');
      return;
    }
    
    setError('');
    const result = await resetPassword(email.trim());
    if (result.success) {
      Alert.alert(
        '📧 Email Sent!',
        'Check your inbox for password reset instructions.',
        [{ text: 'OK', onPress: () => setMode('login') }]
      );
    } else if (result.error) {
      setError(result.error);
    }
  };

  const handleGuestMode = async () => {
    await continueAsGuest();
  };

  const renderLoginForm = () => (
    <>
      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Email</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
          placeholder="your@email.com"
          placeholderTextColor={colors.textSecondary}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Password</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
          placeholder="••••••••"
          placeholderTextColor={colors.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
        />
      </View>

      <TouchableOpacity onPress={() => setMode('forgot')}>
        <Text style={[styles.forgotPassword, { color: '#FF6B35' }]}>Forgot password?</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.primaryButton} onPress={handleLogin} disabled={isLoading}>
        <LinearGradient
          colors={['#FF6B35', '#FF4D7D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.primaryButtonGradient}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Sign In</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.switchModeContainer}>
        <Text style={[styles.switchModeText, { color: colors.textSecondary }]}>
          Don't have an account?{' '}
        </Text>
        <TouchableOpacity onPress={() => { setMode('signup'); setError(''); }}>
          <Text style={[styles.switchModeLink, { color: '#FF6B35' }]}>Sign Up</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderSignUpForm = () => (
    <>
      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Your Name</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
          placeholder="John Doe"
          placeholderTextColor={colors.textSecondary}
          value={displayName}
          onChangeText={setDisplayName}
          autoCapitalize="words"
          autoComplete="name"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Email</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
          placeholder="your@email.com"
          placeholderTextColor={colors.textSecondary}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Password</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
          placeholder="At least 6 characters"
          placeholderTextColor={colors.textSecondary}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password-new"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Confirm Password</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
          placeholder="••••••••"
          placeholderTextColor={colors.textSecondary}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          secureTextEntry
          autoComplete="password-new"
        />
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={handleSignUp} disabled={isLoading}>
        <LinearGradient
          colors={['#FF6B35', '#FF4D7D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.primaryButtonGradient}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Create Account</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.switchModeContainer}>
        <Text style={[styles.switchModeText, { color: colors.textSecondary }]}>
          Already have an account?{' '}
        </Text>
        <TouchableOpacity onPress={() => { setMode('login'); setError(''); }}>
          <Text style={[styles.switchModeLink, { color: '#FF6B35' }]}>Sign In</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  const renderForgotForm = () => (
    <>
      <Text style={[styles.forgotDescription, { color: colors.textSecondary }]}>
        Enter your email and we'll send you instructions to reset your password.
      </Text>

      <View style={styles.inputContainer}>
        <Text style={[styles.inputLabel, { color: colors.textSecondary }]}>Email</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.input, color: colors.text, borderColor: colors.border }]}
          placeholder="your@email.com"
          placeholderTextColor={colors.textSecondary}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
      </View>

      <TouchableOpacity style={styles.primaryButton} onPress={handleForgotPassword} disabled={isLoading}>
        <LinearGradient
          colors={['#FF6B35', '#FF4D7D']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.primaryButtonGradient}
        >
          {isLoading ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <Text style={styles.primaryButtonText}>Send Reset Link</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => { setMode('login'); setError(''); }} style={styles.backButton}>
        <Text style={[styles.backButtonText, { color: '#FF6B35' }]}>← Back to Sign In</Text>
      </TouchableOpacity>
    </>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Theme Toggle Button */}
        <TouchableOpacity style={styles.themeToggle} onPress={toggleTheme}>
          <View style={[styles.themeToggleInner, { backgroundColor: isDark ? '#333' : 'rgba(0,0,0,0.1)' }]}>
            <Ionicons 
              name={isDark ? "sunny" : "moon"} 
              size={20} 
              color={isDark ? "#FFC233" : "#FF6B35"} 
            />
          </View>
        </TouchableOpacity>

        {/* Logo & Title */}
        <View style={styles.header}>
          <Text style={styles.logo}>🚀</Text>
          <Text style={[styles.title, { color: colors.text }]}>Delayn't</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {mode === 'login' && 'Welcome back! Sign in to continue'}
            {mode === 'signup' && 'Create an account to get started'}
            {mode === 'forgot' && 'Reset your password'}
          </Text>
        </View>

        {/* Form Card */}
        <View style={[styles.card, { backgroundColor: colors.card }]}>
          {error ? (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          {mode === 'login' && renderLoginForm()}
          {mode === 'signup' && renderSignUpForm()}
          {mode === 'forgot' && renderForgotForm()}
        </View>

        {/* Divider */}
        {mode !== 'forgot' && (
          <View style={styles.dividerContainer}>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
            <Text style={[styles.dividerText, { color: colors.textSecondary }]}>OR</Text>
            <View style={[styles.divider, { backgroundColor: colors.border }]} />
          </View>
        )}

        {/* Social & Guest Options */}
        {mode !== 'forgot' && (
          <View style={styles.alternativeOptions}>
            {/* Google Sign-In Button - Commented out until configured */}
            {/* 
            <TouchableOpacity 
              style={[styles.socialButton, { backgroundColor: colors.card, borderColor: colors.border }]}
              onPress={handleGoogleSignIn}
            >
              <Text style={styles.socialIcon}>🔷</Text>
              <Text style={[styles.socialButtonText, { color: colors.text }]}>Continue with Google</Text>
            </TouchableOpacity>
            */}

            {/* Guest Mode */}
            <TouchableOpacity 
              style={[styles.guestButton, { borderColor: colors.border }]}
              onPress={handleGuestMode}
            >
              <Text style={[styles.guestButtonText, { color: colors.textSecondary }]}>
                👤 Continue without account
              </Text>
            </TouchableOpacity>

            <Text style={[styles.guestNote, { color: colors.textSecondary }]}>
              Your data will be stored locally only
            </Text>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  themeToggle: {
    position: 'absolute',
    top: 60,
    right: 20,
    zIndex: 10,
  },
  themeToggleInner: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
  },
  card: {
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  errorContainer: {
    backgroundColor: '#FEF2F2',
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  errorText: {
    color: '#DC2626',
    fontSize: 14,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    borderWidth: 1,
  },
  forgotPassword: {
    textAlign: 'right',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 24,
  },
  primaryButton: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  primaryButtonGradient: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  switchModeContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  switchModeText: {
    fontSize: 14,
  },
  switchModeLink: {
    fontSize: 14,
    fontWeight: '700',
  },
  forgotDescription: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  backButton: {
    alignItems: 'center',
    marginTop: 8,
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 24,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 16,
    fontSize: 14,
    fontWeight: '600',
  },
  alternativeOptions: {
    alignItems: 'center',
  },
  socialButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    marginBottom: 12,
  },
  socialIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  socialButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  guestButton: {
    borderRadius: 16,
    padding: 16,
    width: '100%',
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  guestButtonText: {
    fontSize: 16,
    fontWeight: '500',
  },
  guestNote: {
    fontSize: 12,
    marginTop: 12,
    textAlign: 'center',
  },
});

export default AuthScreen;
