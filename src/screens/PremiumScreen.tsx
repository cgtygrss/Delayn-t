import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { usePremium } from '../context/PremiumContext';
import PurchaseService from '../services/purchaseService';
import { PACKAGES } from '../config/packages';
import { useAuth } from '../context/AuthContext';

// Example product ids — replace with your App Store / Play Console ids
const PRODUCT_IDS = {
  MONTHLY: __DEV__ ? 'delaynt.premium.monthly.dev' : 'com.delaynt.premium.monthly',
  ANNUAL: __DEV__ ? 'delaynt.premium.annual.dev' : 'com.delaynt.premium.annual',
};

const PremiumScreen = ({ navigation }: { navigation?: any }) => {
  const { theme } = useTheme();
  const { isPremium, setPremium } = usePremium();
  const { user, isGuest, signIn, signUp } = useAuth();

  // For demo: treat all users as new. In production, check user creation date or Firestore flag.
  const isNewCustomer = true;

  // Get package info
  const plus = PACKAGES.plus;
  const ultra = PACKAGES.ultra;
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authDisplayName, setAuthDisplayName] = useState('');
  const [postAuthAction, setPostAuthAction] = useState<null | { type: 'buy' | 'restore'; productId?: string }>(null);

  useEffect(() => {
    (async () => {
      await PurchaseService.init();
      // Try to load products (safe no-op if module missing)
      const prods = await PurchaseService.getSubscriptions(Object.values(PRODUCT_IDS));
      setProducts(prods || []);
    })();
  }, []);

  const onBuy = async (productId: string) => {
    // Require an account for purchases — guests must sign in / sign up first
    if (isGuest) {
      Alert.alert(
        'Sign in required',
        'You need an account to purchase premium. Please sign in or create an account.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In / Create', onPress: () => { setPostAuthAction({ type: 'buy', productId }); setShowAuthModal(true); } },
        ]
      );
      return;
    }
    setLoading(true);
    try {
      const result = await PurchaseService.requestPurchase(productId);
      // NOTE: In production you MUST validate receipts server-side before granting entitlement.
      // For DEV, we accept a devFallback and mark premium locally.
      if (result && result.devFallback) {
        await setPremium(true);
        Alert.alert('Premium (DEV)', 'Premium enabled (dev fallback).');
      } else {
        // Ideally verify receipt server-side, then setPremium(true) on success
        await setPremium(true);
        Alert.alert('Purchase success', 'Thank you! Premium unlocked.');
        await PurchaseService.finishTransaction(result);
      }
    } catch (error: any) {
      console.error('Purchase failed:', error);
      Alert.alert('Purchase failed', error?.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const onRestore = async () => {
    // Require an account to restore purchases
    if (isGuest) {
      Alert.alert(
        'Sign in required',
        'You need an account to restore purchases. Please sign in or create an account.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In / Create', onPress: () => { setPostAuthAction({ type: 'restore' }); setShowAuthModal(true); } },
        ]
      );
      return;
    }
    setLoading(true);
    try {
      const restored = await PurchaseService.restorePurchases();
      if (restored && restored.length > 0) {
        // Production: inspect receipts/subscriptions to ensure validity
        await setPremium(true);
        Alert.alert('Restored', 'Previous purchase restored — premium enabled.');
      } else {
        Alert.alert('No purchases', 'No previous purchases found.');
      }
    } catch (error) {
      console.error('Restore failed:', error);
      Alert.alert('Restore failed', 'Could not restore purchases.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Simple embedded auth modal for guest->sign-in flow (keeps user in app) */}
      {showAuthModal && (
        <View style={[styles.authModal, { backgroundColor: theme.card }]}> 
          <Text style={[styles.title, { color: theme.text }]}>Sign In / Create Account</Text>
          <View style={{ marginTop: 12 }}>
            <Text style={{ color: theme.textSecondary }}>Email</Text>
            <TextInput value={authEmail} onChangeText={setAuthEmail} style={styles.authInput} placeholder="you@email.com" />
            <Text style={{ color: theme.textSecondary, marginTop: 8 }}>Password</Text>
            <TextInput value={authPassword} onChangeText={setAuthPassword} secureTextEntry style={styles.authInput} placeholder="••••••" />
            {authMode === 'signup' && (
              <>
                <Text style={{ color: theme.textSecondary, marginTop: 8 }}>Display name</Text>
                <TextInput value={authDisplayName} onChangeText={setAuthDisplayName} style={styles.authInput} placeholder="Your name" />
              </>
            )}

            <View style={{ flexDirection: 'row', marginTop: 12 }}>
              <TouchableOpacity style={[styles.buyButton, { flex: 1, marginRight: 8 }]} onPress={async () => {
                try {
                  if (authMode === 'login') {
                    await signIn(authEmail, authPassword);
                  } else {
                    await signUp(authEmail, authPassword, authDisplayName || '');
                  }
                  setShowAuthModal(false);
                  // After successful auth, continue the pending action
                  if (postAuthAction) {
                    if (postAuthAction.type === 'buy' && postAuthAction.productId) await onBuy(postAuthAction.productId);
                    if (postAuthAction.type === 'restore') await onRestore();
                    setPostAuthAction(null);
                  }
                } catch (e) {
                  // errors are surfaced by AuthContext; keep modal open
                }
              }}>
                <Text style={styles.buyText}>{authMode === 'login' ? 'Sign In' : 'Create Account'}</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.restoreButton, { flex: 1 }]} onPress={() => setAuthMode(authMode === 'login' ? 'signup' : 'login')}>
                <Text style={[styles.restoreText, { color: theme.primary }]}>{authMode === 'login' ? 'Switch to Sign Up' : 'Switch to Sign In'}</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={{ marginTop: 8 }} onPress={() => setShowAuthModal(false)}>
              <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Go Premium</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Remove ads and unlock premium features</Text>
      </View>

      <View style={styles.features}>
        <Text style={[styles.featureItem, { color: theme.text }]}>• {plus.features.join('\n• ')}</Text>
        <Text style={[styles.featureItem, { color: theme.text, marginTop: 12 }]}>Ultra includes everything in Plus, plus:</Text>
        <Text style={[styles.featureItem, { color: theme.text }]}>• {ultra.features.filter(f => !plus.features.includes(f)).join('\n• ')}</Text>
      </View>

      <View style={styles.actions}>
        {loading ? (
          <ActivityIndicator size="large" color={theme.primary} />
        ) : (
          <>
            {/* Plus Offer */}
            <TouchableOpacity style={[styles.buyButton, { backgroundColor: theme.primary }]} onPress={() => onBuy(Object.values(PRODUCT_IDS)[0])}>
              <Text style={styles.buyText}>
                {plus.freeTrialDays ? `Start Free Trial (${plus.freeTrialDays} days)` : 'Upgrade to Plus'}
                {isNewCustomer && plus.has3MonthsDiscount ? ` • ${plus.discount3MonthsPrice?.toFixed(2)} USD for 3 months` : ` • ${plus.priceMonthly?.toFixed(2)} USD / month`}
              </Text>
            </TouchableOpacity>
            {/* Ultra Offer */}
            <TouchableOpacity style={[styles.buyButton, { backgroundColor: '#6C47FF', marginTop: 12 }]} onPress={() => onBuy(Object.values(PRODUCT_IDS)[0])}>
              <Text style={styles.buyText}>
                {ultra.freeTrialDays ? `Start Free Trial (${ultra.freeTrialDays} days)` : 'Upgrade to Ultra'}
                {isNewCustomer && ultra.has3MonthsDiscount ? ` • ${ultra.discount3MonthsPrice?.toFixed(2)} USD for 3 months` : ` • ${ultra.priceMonthly?.toFixed(2)} USD / month`}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.restoreButton, { borderColor: theme.primary }]} onPress={onRestore}>
              <Text style={[styles.restoreText, { color: theme.primary }]}>Restore Purchase</Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      <View style={styles.footer}>
        <Text style={[styles.small, { color: theme.textSecondary }]}>Signed in as: {user?.email || 'guest'}</Text>
        {isPremium && <Text style={[styles.premiumTag, { color: theme.primary }]}>Premium active</Text>}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { marginTop: 12, marginBottom: 20 },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { fontSize: 14, marginTop: 6 },
  features: { marginVertical: 20 },
  featureItem: { fontSize: 16, marginVertical: 6 },
  actions: { marginTop: 24, alignItems: 'center' },
  buyButton: { paddingVertical: 14, paddingHorizontal: 20, borderRadius: 12, width: '100%', alignItems: 'center' },
  buyText: { color: '#fff', fontWeight: '700' },
  restoreButton: { marginTop: 12, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12, width: '100%', alignItems: 'center', borderWidth: 1 },
  restoreText: { fontWeight: '600' },
  footer: { marginTop: 24, alignItems: 'center' },
  small: { fontSize: 12 },
  premiumTag: { marginTop: 8, fontWeight: '700' },
  authModal: {
    position: 'absolute',
    top: 80,
    left: 20,
    right: 20,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 50,
  },
  authInput: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
    backgroundColor: '#FFF',
  },
});

export default PremiumScreen;
