import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';
import { usePremium } from '../context/PremiumContext';
import PurchaseService from '../services/purchaseService';
import { useAuth } from '../context/AuthContext';

// Example product ids — replace with your App Store / Play Console ids
const PRODUCT_IDS = {
  MONTHLY: __DEV__ ? 'delaynt.premium.monthly.dev' : 'com.delaynt.premium.monthly',
  ANNUAL: __DEV__ ? 'delaynt.premium.annual.dev' : 'com.delaynt.premium.annual',
};

const PremiumScreen = ({ navigation }: { navigation?: any }) => {
  const { theme } = useTheme();
  const { isPremium, setPremium } = usePremium();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    (async () => {
      await PurchaseService.init();
      // Try to load products (safe no-op if module missing)
      const prods = await PurchaseService.getSubscriptions(Object.values(PRODUCT_IDS));
      setProducts(prods || []);
    })();
  }, []);

  const onBuy = async (productId: string) => {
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
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Go Premium</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>Remove ads and unlock premium features</Text>
      </View>

      <View style={styles.features}>
        <Text style={[styles.featureItem, { color: theme.text }]}>• Remove all ads</Text>
        <Text style={[styles.featureItem, { color: theme.text }]}>• Unlimited goals & templates</Text>
        <Text style={[styles.featureItem, { color: theme.text }]}>• Advanced analytics & export</Text>
        <Text style={[styles.featureItem, { color: theme.text }]}>• Priority support</Text>
      </View>

      <View style={styles.actions}>
        {loading ? (
          <ActivityIndicator size="large" color={theme.primary} />
        ) : (
          <> 
            <TouchableOpacity style={[styles.buyButton, { backgroundColor: theme.primary }]} onPress={() => onBuy(Object.values(PRODUCT_IDS)[0])}>
              <Text style={styles.buyText}>Start Free Trial • {products[0]?.localizedPrice || '$4.99 / month'}</Text>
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
});

export default PremiumScreen;
