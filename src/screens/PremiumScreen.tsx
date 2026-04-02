import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  withSequence,
  withSpring,
  interpolate,
  Easing,
  FadeInDown,
  FadeInUp,
  ZoomIn,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePremium } from '../context/PremiumContext';
import { useAuth } from '../context/AuthContext';
import { SubscriptionService } from '../services/subscriptionService';
import { PurchaseService } from '../services/purchaseService';
import { PACKAGE_TO_PRODUCT_ID } from '../config/iap';


const PACKAGES = [
  {
    id: 'monthly',
    title: 'Monthly',
    price: '$0.99',
    period: '/month',
    popular: false,
    savings: null,
    description: 'Try it out',
  },
  {
    id: 'yearly',
    title: 'Annual',
    price: '$9.99',
    period: '/year',
    popular: true,
    savings: '16% OFF',
    monthlyEquivalent: '$0.83/mo',
    description: 'Best value',
  },
];

const FEATURES = [
  { icon: 'infinite', label: 'Unlimited goals' },
  { icon: 'sparkles', label: 'AI Coach — full access' },
  { icon: 'shuffle', label: 'Surprise Me! — 20/day' },
  { icon: 'stats-chart', label: 'Advanced analytics' },
  { icon: 'color-palette', label: 'All custom themes' },
  { icon: 'ban', label: 'No ads, ever' },
  { icon: 'cloud-done', label: 'Cloud backup' },
  { icon: 'people', label: 'Unlimited friends & social' },
];

type Props = { navigation: any };

export default function PremiumScreen({ navigation }: Props) {
  const { theme, isDark } = useTheme();
  const { isPremium, loading: isLoading, setPremium, refresh } = usePremium();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const [selectedPackage, setSelectedPackage] = useState('yearly');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [processingPurchase, setProcessingPurchase] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);

  const shimmer = useSharedValue(0);
  const btnScale = useSharedValue(1);

  const BG = isDark ? '#0D0D0F' : '#F7F7FA';
  const CARD = isDark ? '#1A1A1F' : '#FFFFFF';
  const ACCENT = theme.primary;
  const BORDER = isDark ? '#2A2A30' : '#E5E5EA';

  useEffect(() => {
    shimmer.value = withRepeat(
      withTiming(1, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
      -1,
      true
    );
  }, []);

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 1], [0.7, 1]),
  }));

  const btnAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: btnScale.value }],
  }));

  const handlePurchase = async () => {
    if (processingPurchase || isLoading) return;
    if (!user) { setShowAuthModal(true); return; }

    btnScale.value = withSequence(
      withSpring(0.96),
      withSpring(1)
    );

    try {
      setProcessingPurchase(true);
      setStatusMessage(null);

      await PurchaseService.init();

      const productId = PACKAGE_TO_PRODUCT_ID[selectedPackage];
      if (!productId) throw new Error('Invalid plan selected');

      const purchase = await PurchaseService.requestPurchase(productId);

      if (purchase?.devFallback) {
        await setPremium(true);
        setStatusMessage({ text: 'Premium activated! (Dev mode)', isError: false });
      } else if (purchase) {
        await SubscriptionService.validateAndActivatePurchase(purchase);
        await PurchaseService.finishTransaction(purchase);
        await refresh();
        setStatusMessage({ text: 'Welcome to Premium! 🎉', isError: false });
      }
    } catch (error: any) {
      if (
        error?.code === 'E_USER_CANCELLED' ||
        error?.userCancelled === true ||
        (typeof error?.message === 'string' && error.message.toLowerCase().includes('cancel'))
      ) {
        return;
      }
      setStatusMessage({ text: error?.message || 'Purchase failed. Please try again.', isError: true });
    } finally {
      setProcessingPurchase(false);
    }
  };

  const handleRestore = async () => {
    if (processingPurchase || isLoading) return;
    if (!user) { setShowAuthModal(true); return; }

    try {
      setProcessingPurchase(true);
      setStatusMessage({ text: 'Checking purchases…', isError: false });

      await PurchaseService.init();
      const purchases = await PurchaseService.restorePurchases();

      if (purchases && purchases.length > 0) {
        const latest = purchases[purchases.length - 1];
        try {
          await SubscriptionService.validateAndActivatePurchase(latest);
          await refresh();
          setStatusMessage({ text: 'Premium restored successfully.', isError: false });
        } catch {
          await refresh();
          const stillPremium = await SubscriptionService.checkPremiumStatus(user.uid);
          setStatusMessage({
            text: stillPremium ? 'Premium restored.' : 'No active subscription found.',
            isError: !stillPremium,
          });
        }
      } else {
        await refresh();
        const isPremiumNow = await SubscriptionService.checkPremiumStatus(user.uid);
        setStatusMessage({
          text: isPremiumNow ? 'Premium restored.' : 'No active subscription found.',
          isError: !isPremiumNow,
        });
      }
    } catch (error: any) {
      setStatusMessage({ text: error?.message || 'Restore failed.', isError: true });
    } finally {
      setProcessingPurchase(false);
    }
  };

  const selectedPkg = PACKAGES.find((p) => p.id === selectedPackage)!;

  // ── Already Premium ──────────────────────────────────────────────────────
  if (isPremium) {
    return (
      <View style={[styles.container, { backgroundColor: BG }]}>
        <SafeAreaView style={styles.safeArea}>
          <Animated.View entering={ZoomIn.springify()} style={styles.premiumActiveContainer}>
            <LinearGradient
              colors={[ACCENT, ACCENT + 'AA']}
              style={styles.activeBadge}
            >
              <Text style={styles.activeBadgeEmoji}>👑</Text>
            </LinearGradient>
            <Text style={[styles.activeTitleText, { color: theme.text }]}>You're Premium</Text>
            <Text style={[styles.activeSubText, { color: theme.textSecondary }]}>
              All features unlocked. Thank you for your support!
            </Text>
            <TouchableOpacity
              style={[styles.activeBackBtn, { backgroundColor: ACCENT }]}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.activeBackBtnText}>Back to App</Text>
            </TouchableOpacity>
          </Animated.View>
        </SafeAreaView>
      </View>
    );
  }

  // ── Main Paywall ─────────────────────────────────────────────────────────
  return (
    <View style={[styles.container, { backgroundColor: BG }]}>
      <SafeAreaView style={styles.safeArea}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.closeBtn, { backgroundColor: CARD, borderColor: BORDER, borderWidth: 1 }]}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={18} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleRestore} disabled={processingPurchase || isLoading}>
            <Text style={[styles.restoreLink, { color: theme.textSecondary }]}>Restore</Text>
          </TouchableOpacity>
        </View>

        {/* Status banner */}
        {statusMessage ? (
          <Animated.View
            entering={FadeInDown}
            style={[
              styles.statusBanner,
              {
                backgroundColor: statusMessage.isError
                  ? '#FF3B3015'
                  : ACCENT + '18',
                borderColor: statusMessage.isError ? '#FF3B3040' : ACCENT + '40',
              },
            ]}
          >
            <Ionicons
              name={statusMessage.isError ? 'alert-circle' : 'checkmark-circle'}
              size={16}
              color={statusMessage.isError ? '#FF3B30' : ACCENT}
            />
            <Text style={[styles.statusText, { color: statusMessage.isError ? '#FF3B30' : ACCENT }]}>
              {statusMessage.text}
            </Text>
          </Animated.View>
        ) : null}

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.scrollContent, { paddingBottom: 140 + insets.bottom }]}
        >

          {/* Hero */}
          <Animated.View entering={FadeInDown.delay(80)} style={styles.hero}>
            <Animated.View style={shimmerStyle}>
              <LinearGradient
                colors={[ACCENT, ACCENT + 'CC', '#FF6B9D']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.heroIcon}
              >
                <Text style={styles.heroEmoji}>✦</Text>
              </LinearGradient>
            </Animated.View>
            <Text style={[styles.heroTitle, { color: theme.text }]}>Go Premium</Text>
            <Text style={[styles.heroSub, { color: theme.textSecondary }]}>
              Unlock everything. Reach every goal.
            </Text>
          </Animated.View>

          {/* Plan cards */}
          <Animated.View entering={FadeInDown.delay(160)} style={styles.plansRow}>
            {PACKAGES.map((pkg) => {
              const selected = selectedPackage === pkg.id;
              return (
                <TouchableOpacity
                  key={pkg.id}
                  style={[
                    styles.planCard,
                    {
                      backgroundColor: selected ? ACCENT : CARD,
                      borderColor: selected ? ACCENT : BORDER,
                      borderWidth: selected ? 0 : 1,
                    },
                  ]}
                  onPress={() => setSelectedPackage(pkg.id)}
                  activeOpacity={0.85}
                >
                  {pkg.popular && (
                    <View style={[styles.popularPill, { backgroundColor: selected ? '#fff' : ACCENT }]}>
                      <Text style={[styles.popularPillText, { color: selected ? ACCENT : '#fff' }]}>
                        BEST VALUE
                      </Text>
                    </View>
                  )}
                  <Text style={[styles.planTitle, { color: selected ? '#fff' : theme.textSecondary }]}>
                    {pkg.title}
                  </Text>
                  <Text style={[styles.planPrice, { color: selected ? '#fff' : theme.text }]}>
                    {pkg.price}
                  </Text>
                  <Text style={[styles.planPeriod, { color: selected ? '#ffffffAA' : theme.textSecondary }]}>
                    {pkg.period}
                  </Text>
                  {pkg.monthlyEquivalent && (
                    <Text style={[styles.planEquiv, { color: selected ? '#ffffffCC' : theme.textSecondary }]}>
                      {pkg.monthlyEquivalent}
                    </Text>
                  )}
                  {pkg.savings && (
                    <View style={[styles.savingsPill, { backgroundColor: selected ? '#ffffff25' : ACCENT + '18' }]}>
                      <Text style={[styles.savingsPillText, { color: selected ? '#fff' : ACCENT }]}>
                        {pkg.savings}
                      </Text>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </Animated.View>

          {/* Features */}
          <Animated.View entering={FadeInDown.delay(240)} style={[styles.featuresCard, { backgroundColor: CARD, borderColor: BORDER }]}>
            <Text style={[styles.featuresTitle, { color: theme.text }]}>Everything included</Text>
            {FEATURES.map((f, i) => (
              <View
                key={f.label}
                style={[
                  styles.featureRow,
                  i < FEATURES.length - 1 && { borderBottomWidth: 1, borderBottomColor: BORDER },
                ]}
              >
                <View style={[styles.featureIconWrap, { backgroundColor: ACCENT + '18' }]}>
                  <Ionicons name={f.icon as any} size={16} color={ACCENT} />
                </View>
                <Text style={[styles.featureLabel, { color: theme.text }]}>{f.label}</Text>
                <Ionicons name="checkmark" size={16} color={ACCENT} />
              </View>
            ))}
          </Animated.View>

          {/* Guarantee */}
          <Animated.View entering={FadeInDown.delay(300)}>
            <View style={[styles.guaranteeRow, { backgroundColor: CARD, borderColor: BORDER }]}>
              <Ionicons name="shield-checkmark" size={20} color={ACCENT} />
              <View style={{ flex: 1 }}>
                <Text style={[styles.guaranteeTitle, { color: theme.text }]}>7-day money-back guarantee</Text>
                <Text style={[styles.guaranteeSub, { color: theme.textSecondary }]}>
                  Not happy? Full refund, no questions asked.
                </Text>
              </View>
            </View>
          </Animated.View>

        </ScrollView>

        {/* CTA */}
        <Animated.View
          style={[styles.ctaWrap, btnAnimStyle, { paddingBottom: Math.max(insets.bottom, 20) }]}
        >
          <View style={[styles.ctaBg, { backgroundColor: BG }]}>
            <TouchableOpacity
              onPress={handlePurchase}
              disabled={isLoading || processingPurchase}
              activeOpacity={0.9}
              style={styles.ctaTouch}
            >
              <LinearGradient
                colors={[ACCENT, ACCENT + 'CC']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.ctaBtn}
              >
                {(isLoading || processingPurchase) ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <>
                    <Text style={styles.ctaBtnText}>
                      Start for {selectedPkg.price}{selectedPkg.period}
                    </Text>
                    <Ionicons name="arrow-forward" size={18} color="#fff" />
                  </>
                )}
              </LinearGradient>
            </TouchableOpacity>
            <Text style={[styles.ctaCaption, { color: theme.textSecondary }]}>
              Cancel anytime · Auto-renews · Secure payment
            </Text>
          </View>
        </Animated.View>

      </SafeAreaView>

      {/* Auth modal */}
      {showAuthModal && (
        <View style={styles.modalOverlay}>
          <Animated.View
            entering={FadeInUp.springify()}
            style={[styles.modalSheet, { backgroundColor: CARD, borderColor: BORDER }]}
          >
            <View style={[styles.modalIconWrap, { backgroundColor: ACCENT + '18' }]}>
              <Ionicons name="lock-closed" size={28} color={ACCENT} />
            </View>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Sign in to continue</Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              Create an account to purchase and sync your Premium access across devices.
            </Text>
            <TouchableOpacity
              style={[styles.modalPrimaryBtn, { backgroundColor: ACCENT }]}
              onPress={() => { setShowAuthModal(false); navigation.navigate('Auth'); }}
            >
              <Text style={styles.modalPrimaryText}>Sign In / Sign Up</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalSecondaryBtn} onPress={() => setShowAuthModal(false)}>
              <Text style={[styles.modalSecondaryText, { color: theme.textSecondary }]}>Not now</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },

  // Header
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  restoreLink: { fontSize: 14, fontWeight: '500' },

  // Status
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  statusText: { fontSize: 13, fontWeight: '500', flex: 1 },

  // Scroll
  scrollContent: { paddingHorizontal: 20, paddingTop: 8 },

  // Hero
  hero: { alignItems: 'center', paddingVertical: 28 },
  heroIcon: {
    width: 72,
    height: 72,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  heroEmoji: { fontSize: 30, color: '#fff' },
  heroTitle: { fontSize: 32, fontWeight: '800', letterSpacing: -0.5, marginBottom: 8 },
  heroSub: { fontSize: 15, textAlign: 'center', lineHeight: 22 },

  // Plans
  plansRow: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  planCard: {
    flex: 1,
    borderRadius: 20,
    padding: 18,
    alignItems: 'center',
    minHeight: 150,
    justifyContent: 'center',
    position: 'relative',
    overflow: 'visible',
  },
  popularPill: {
    position: 'absolute',
    top: -10,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  popularPillText: { fontSize: 9, fontWeight: '800', letterSpacing: 0.5 },
  planTitle: { fontSize: 12, fontWeight: '600', marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 },
  planPrice: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  planPeriod: { fontSize: 12, marginTop: 2, marginBottom: 6 },
  planEquiv: { fontSize: 11, marginBottom: 6 },
  savingsPill: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 10, marginTop: 4 },
  savingsPillText: { fontSize: 10, fontWeight: '700' },

  // Features
  featuresCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 4,
    marginBottom: 14,
  },
  featuresTitle: {
    fontSize: 13,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 10,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 12,
  },
  featureIconWrap: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureLabel: { flex: 1, fontSize: 14, fontWeight: '500' },

  // Guarantee
  guaranteeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  guaranteeTitle: { fontSize: 13, fontWeight: '600', marginBottom: 2 },
  guaranteeSub: { fontSize: 12 },

  // CTA
  ctaWrap: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  ctaBg: { paddingHorizontal: 20, paddingTop: 16 },
  ctaTouch: {
    borderRadius: 18,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  ctaBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 17,
    gap: 8,
  },
  ctaBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  ctaCaption: { textAlign: 'center', fontSize: 11, marginTop: 10, marginBottom: 4 },

  // Already premium
  premiumActiveContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  activeBadge: {
    width: 100,
    height: 100,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 10,
  },
  activeBadgeEmoji: { fontSize: 44 },
  activeTitleText: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  activeSubText: { fontSize: 15, textAlign: 'center', lineHeight: 22, marginBottom: 32 },
  activeBackBtn: { paddingHorizontal: 36, paddingVertical: 15, borderRadius: 16 },
  activeBackBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },

  // Modal
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: 32,
    alignItems: 'center',
  },
  modalIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', marginBottom: 8 },
  modalSub: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  modalPrimaryBtn: {
    width: '100%',
    paddingVertical: 15,
    borderRadius: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  modalPrimaryText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  modalSecondaryBtn: { paddingVertical: 10 },
  modalSecondaryText: { fontSize: 14 },
});
