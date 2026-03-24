import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Dimensions,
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
  interpolate,
  Easing,
  FadeInDown,
  FadeInUp,
  SlideInRight,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { usePremium } from '../context/PremiumContext';
import { useAuth } from '../context/AuthContext';
import { SubscriptionService } from '../services/subscriptionService';


const { width, height } = Dimensions.get('window');

const PACKAGES = [
  {
    id: 'monthly',
    title: 'Monthly',
    price: '$4.99',
    period: '/month',
    popular: false,
    savings: null,
  },
  {
    id: 'yearly',
    title: 'Yearly',
    price: '$29.99',
    period: '/year',
    popular: true,
    savings: '50% OFF',
    monthlyEquivalent: '$2.49/mo',
  },
  {
    id: 'lifetime',
    title: 'Lifetime',
    price: '$79.99',
    period: 'once',
    popular: false,
    savings: 'Pay Once',
  },
];

const FEATURES = [
  { icon: 'infinite-outline', title: 'Unlimited Goals', free: '3 goals', premium: 'Unlimited' },
  { icon: 'shuffle-outline', title: 'Surprise Me!', free: '5/day', premium: '20/day' },
  { icon: 'stats-chart-outline', title: 'Advanced Analytics', free: 'Basic', premium: 'Full' },
  { icon: 'color-palette-outline', title: 'Custom Themes', free: '2 themes', premium: 'All' },
  { icon: 'people-outline', title: 'Friends & Social', free: 'Limited', premium: 'Unlimited' },
  { icon: 'chatbubbles-outline', title: 'AI Coach', free: '—', premium: 'Full Access' },
  { icon: 'cloud-outline', title: 'Cloud Backup', free: '—', premium: '✓' },
  { icon: 'ban-outline', title: 'No Ads', free: 'With Ads', premium: 'Ad-Free' },
];

const TESTIMONIALS = [
  { name: 'Sarah M.', avatar: '👩‍💼', text: "Premium changed my life! I've completed 50+ goals.", rating: 5 },
  { name: 'James K.', avatar: '👨‍🎓', text: 'The AI coach is incredible. Worth every penny!', rating: 5 },
  { name: 'Emily R.', avatar: '👩‍🎨', text: 'Best investment for my personal growth journey.', rating: 5 },
];

type Props = { navigation: any };

export default function PremiumScreen({ navigation }: Props) {
  const { theme, isDark } = useTheme();
  const { isPremium, loading: isLoading, setPremium, refresh } = usePremium();
  const { user } = useAuth();
  const insets = useSafeAreaInsets();

  const [selectedPackage, setSelectedPackage] = useState('yearly');
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);
  const [processingPurchase, setProcessingPurchase] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const glowAnim = useSharedValue(0);
  const floatAnim = useSharedValue(0);
  const pulseAnim = useSharedValue(1);

  useEffect(() => {
    glowAnim.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    floatAnim.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
    pulseAnim.value = withRepeat(
      withSequence(withTiming(1.02, { duration: 1000 }), withTiming(1, { duration: 1000 })),
      -1,
      true
    );
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % TESTIMONIALS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glowAnim.value, [0, 1], [0.3, 0.8]),
    transform: [{ scale: interpolate(glowAnim.value, [0, 1], [1, 1.1]) }],
  }));

  const floatStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: interpolate(floatAnim.value, [0, 1], [0, -10]) }],
  }));

  const pulseStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseAnim.value }],
  }));

  const handlePurchase = async () => {
    if (processingPurchase || isLoading) {
      return;
    }

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    try {
      setProcessingPurchase(true);
      setStatusMessage(null);
      // In a real app, integrate with IAP here
      await setPremium(true);
      setStatusMessage('Premium activated successfully.');
    } catch (error: any) {
      setStatusMessage(error?.message || 'Purchase failed. Please try again.');
    } finally {
      setProcessingPurchase(false);
    }
  };

  const handleRestore = async () => {
    if (processingPurchase || isLoading) {
      return;
    }

    if (!user) {
      setShowAuthModal(true);
      return;
    }

    try {
      setProcessingPurchase(true);
      setStatusMessage(null);
      await refresh();
      const restored = await SubscriptionService.checkPremiumStatus(user.uid);
      if (restored) {
        setStatusMessage('Your premium access has been restored.');
      } else {
        setStatusMessage('No previous purchase was found.');
      }
    } catch (error: any) {
      setStatusMessage(error?.message || 'Restore failed. Please try again.');
    } finally {
      setProcessingPurchase(false);
    }
  };

  const selectedPkg = PACKAGES.find((p) => p.id === selectedPackage)!;

  if (isPremium) {
    return (
      <LinearGradient
        colors={isDark ? ['#1a1a2e', '#16213e', '#0f3460'] : ['#f8f9fa', '#e9ecef', '#dee2e6']}
        style={styles.container}
      >
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.premiumActiveContainer}>
            <Animated.View entering={FadeInDown.delay(200)} style={styles.crownContainer}>
              <View style={[styles.crownGradient, { backgroundColor: theme.primary }]}>
                <Ionicons name="heart" size={60} color="#fff" />
              </View>
            </Animated.View>
            <Animated.Text entering={FadeInDown.delay(400)} style={[styles.premiumActiveTitle, { color: theme.text }]}>
              You're Premium! 💖
            </Animated.Text>
            <Animated.Text entering={FadeInDown.delay(600)} style={[styles.premiumActiveSubtitle, { color: theme.textSecondary }]}>
              Enjoy unlimited access to all features
            </Animated.Text>
            <Animated.View entering={FadeInUp.delay(800)}>
              <TouchableOpacity style={[styles.backButton, { backgroundColor: theme.primary }]} onPress={() => navigation.goBack()}>
                <Text style={styles.backButtonText}>Back to App</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </SafeAreaView>
      </LinearGradient>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#0a0a14' : '#f5f5f7' }]}>
      <Animated.View style={[styles.gradientOrb, styles.orb1, glowStyle]}>
        <LinearGradient colors={[theme.primary, theme.secondary]} style={styles.orbGradient} />
      </Animated.View>
      <Animated.View style={[styles.gradientOrb, styles.orb2, glowStyle]}>
        <LinearGradient colors={[theme.secondary, theme.accent]} style={styles.orbGradient} />
      </Animated.View>
      <Animated.View style={[styles.gradientOrb, styles.orb3, glowStyle]}>
        <LinearGradient colors={[theme.accent, theme.primary]} style={styles.orbGradient} />
      </Animated.View>

      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            style={[styles.closeButton, { backgroundColor: theme.card + '80' }]}
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Close"
          >
            <Ionicons name="close" size={24} color={theme.text} />
          </TouchableOpacity>
          <TouchableOpacity onPress={handleRestore} disabled={isLoading || processingPurchase}>
            <Text style={[styles.restoreText, { color: theme.primary }]}>Restore</Text>
          </TouchableOpacity>
        </View>

        {statusMessage ? (
          <View style={[styles.statusBanner, { backgroundColor: theme.primary + '1A' }]}> 
            <Text style={[styles.statusBannerText, { color: theme.text }]}>{statusMessage}</Text>
          </View>
        ) : null}

        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Animated.View entering={FadeInDown.delay(100)} style={styles.heroSection}>
            <Animated.View style={[styles.premiumBadge, floatStyle]}>
              <View style={[styles.badgeGradient, { backgroundColor: theme.primary }]}>
                <Ionicons name="sparkles" size={40} color="#fff" />
              </View>
            </Animated.View>
            <Text style={[styles.heroTitle, { color: theme.text }]}>
              Unlock Your{'\n'}<Text style={styles.heroTitleGradient}>Full Potential</Text>
            </Text>
            <Text style={[styles.heroSubtitle, { color: theme.textSecondary }]}>
              Join thousands of achievers who reached their goals with Premium
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200)} style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.primary }]}>2M+</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Goals Set</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.primary }]}>500K+</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>Premium Users</Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.primary }]}>4.9★</Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>App Rating</Text>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(300)} style={styles.packagesSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Choose Your Plan</Text>
            <View style={styles.packagesRow}>
              {PACKAGES.map((pkg, index) => (
                <Animated.View key={pkg.id} entering={FadeInDown.delay(400 + index * 100)}>
                  <TouchableOpacity
                    style={[
                      styles.packageCard,
                      { backgroundColor: isDark ? 'rgba(30,30,40,0.8)' : 'rgba(255,255,255,0.9)', borderColor: selectedPackage === pkg.id ? theme.primary : theme.border, borderWidth: selectedPackage === pkg.id ? 2 : 1 },
                      pkg.popular && styles.popularPackage,
                    ]}
                    onPress={() => setSelectedPackage(pkg.id)}
                    activeOpacity={0.8}
                  >
                    {pkg.popular && (
                      <View style={[styles.popularBadge, { backgroundColor: theme.primary }]}>
                        <Text style={styles.popularText}>BEST VALUE</Text>
                      </View>
                    )}
                    {pkg.savings && (
                      <View style={[styles.savingsBadge, { backgroundColor: theme.success + '20' }]}>
                        <Text style={[styles.savingsText, { color: theme.success }]}>{pkg.savings}</Text>
                      </View>
                    )}
                    <Text style={[styles.packageTitle, { color: theme.text }]}>{pkg.title}</Text>
                    <View style={styles.priceContainer}>
                      <Text style={[styles.packagePrice, { color: theme.text }]}>{pkg.price}</Text>
                      <Text style={[styles.packagePeriod, { color: theme.textSecondary }]}>{pkg.period}</Text>
                    </View>
                    {pkg.monthlyEquivalent && <Text style={[styles.monthlyEquivalent, { color: theme.textSecondary }]}>{pkg.monthlyEquivalent}</Text>}
                    {selectedPackage === pkg.id && (
                      <View style={[styles.selectedCheck, { backgroundColor: theme.primary }]}>
                        <Ionicons name="checkmark" size={16} color="#fff" />
                      </View>
                    )}
                  </TouchableOpacity>
                </Animated.View>
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(500)} style={styles.featuresSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>Premium Features</Text>
            <View style={[styles.featuresCard, { backgroundColor: isDark ? 'rgba(30,30,40,0.9)' : 'rgba(255,255,255,0.95)' }]}>
              {FEATURES.map((feature, index) => (
                <Animated.View key={feature.title} entering={SlideInRight.delay(600 + index * 50)} style={[styles.featureRow, index < FEATURES.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.border + '40' }]}>
                  <View style={[styles.featureIconContainer, { backgroundColor: theme.primary + '20' }]}>
                    <Ionicons name={feature.icon as any} size={20} color={theme.primary} />
                  </View>
                  <Text style={[styles.featureTitle, { color: theme.text, flex: 1 }]}>{feature.title}</Text>
                  <View style={styles.featureComparison}>
                    <Text style={[styles.freeValue, { color: theme.textSecondary }]}>{feature.free}</Text>
                    <Ionicons name="arrow-forward" size={12} color={theme.textSecondary} />
                    <Text style={[styles.premiumValue, { color: theme.success }]}>{feature.premium}</Text>
                  </View>
                </Animated.View>
              ))}
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(700)} style={styles.testimonialsSection}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>What Users Say</Text>
            <View style={[styles.testimonialCard, { backgroundColor: isDark ? 'rgba(30,30,40,0.8)' : 'rgba(255,255,255,0.9)' }]}>
              <View style={styles.testimonialStars}>
                {[...Array(TESTIMONIALS[currentTestimonial].rating)].map((_, i) => (
                  <Ionicons key={i} name="star" size={16} color="#FFD700" />
                ))}
              </View>
              <Text style={[styles.testimonialText, { color: theme.text }]}>"{TESTIMONIALS[currentTestimonial].text}"</Text>
              <View style={styles.testimonialAuthor}>
                <Text style={styles.testimonialAvatar}>{TESTIMONIALS[currentTestimonial].avatar}</Text>
                <Text style={[styles.testimonialName, { color: theme.textSecondary }]}>{TESTIMONIALS[currentTestimonial].name}</Text>
              </View>
              <View style={styles.testimonialDots}>
                {TESTIMONIALS.map((_, index) => (
                  <View key={index} style={[styles.testimonialDot, { backgroundColor: index === currentTestimonial ? theme.primary : theme.border }]} />
                ))}
              </View>
            </View>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(800)} style={styles.guaranteeSection}>
            <View style={[styles.guaranteeCard, { backgroundColor: theme.success + '15' }]}>
              <Ionicons name="shield-checkmark" size={24} color={theme.success} />
              <View style={styles.guaranteeText}>
                <Text style={[styles.guaranteeTitle, { color: theme.success }]}>7-Day Money Back Guarantee</Text>
                <Text style={[styles.guaranteeSubtitle, { color: theme.textSecondary }]}>Not satisfied? Full refund, no questions asked.</Text>
              </View>
            </View>
          </Animated.View>

          <View style={{ height: 120 }} />
        </ScrollView>

        <Animated.View style={[styles.ctaContainer, pulseStyle]}>
          <View style={[styles.ctaBlur, { backgroundColor: isDark ? 'rgba(10,10,20,0.95)' : 'rgba(255,255,255,0.95)', paddingBottom: Math.max(insets.bottom, 16) }]}>
            <TouchableOpacity
              style={styles.ctaButton}
              onPress={handlePurchase}
              disabled={isLoading || processingPurchase}
              activeOpacity={0.9}
            >
              <View style={[styles.ctaGradient, { backgroundColor: theme.primary }]}>
                {(isLoading || processingPurchase) ? <ActivityIndicator color="#fff" /> : (
                  <>
                    <Text style={styles.ctaText}>Join Premium — {selectedPkg.price}{selectedPkg.period !== 'once' ? selectedPkg.period : ''}</Text>
                    <Ionicons name="heart" size={20} color="#fff" />
                  </>
                )}
              </View>
            </TouchableOpacity>
            <Text style={[styles.ctaSubtext, { color: theme.textSecondary }]}>Cancel anytime • Instant access</Text>
          </View>
        </Animated.View>
      </SafeAreaView>

      {showAuthModal && (
        <View style={styles.modalOverlay}>
          <View style={[styles.modalBlur, { backgroundColor: isDark ? 'rgba(0,0,0,0.8)' : 'rgba(0,0,0,0.6)' }]}>
            <View style={[styles.modalContent, { backgroundColor: theme.card }]}>
              <Ionicons name="lock-closed" size={48} color={theme.primary} />
              <Text style={[styles.modalTitle, { color: theme.text }]}>Sign In Required</Text>
              <Text style={[styles.modalSubtitle, { color: theme.textSecondary }]}>Create an account to purchase Premium and sync your progress.</Text>
              <TouchableOpacity style={[styles.modalButton, { backgroundColor: theme.primary }]} onPress={() => { setShowAuthModal(false); navigation.navigate('Auth'); }}>
                <Text style={styles.modalButtonText}>Sign In / Sign Up</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalCancelButton} onPress={() => setShowAuthModal(false)}>
                <Text style={[styles.modalCancelText, { color: theme.textSecondary }]}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  gradientOrb: { position: 'absolute', borderRadius: 999, overflow: 'hidden' },
  orb1: { width: 300, height: 300, top: -100, right: -100 },
  orb2: { width: 250, height: 250, top: height * 0.3, left: -100 },
  orb3: { width: 200, height: 200, bottom: 100, right: -50 },
  orbGradient: { width: '100%', height: '100%', opacity: 0.3 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, paddingBottom: 10 },
  closeButton: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  restoreText: { fontSize: 16, fontWeight: '600' },
  statusBanner: {
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
  },
  statusBannerText: {
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
  scrollView: { flex: 1 },
  scrollContent: { paddingHorizontal: 20 },
  heroSection: { alignItems: 'center', marginTop: 20, marginBottom: 30 },
  premiumBadge: { marginBottom: 20 },
  badgeGradient: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', shadowColor: '#FFD700', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 12 },
  heroTitle: { fontSize: 34, fontWeight: '800', textAlign: 'center', lineHeight: 42, marginBottom: 12 },
  heroTitleGradient: { color: '#F47B64' },
  heroSubtitle: { fontSize: 16, textAlign: 'center', paddingHorizontal: 20, lineHeight: 22 },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginBottom: 30, paddingVertical: 16 },
  statItem: { alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: '700' },
  statLabel: { fontSize: 12, marginTop: 4 },
  statDivider: { width: 1, height: 30 },
  packagesSection: { marginBottom: 30 },
  sectionTitle: { fontSize: 20, fontWeight: '700', marginBottom: 16, textAlign: 'center' },
  packagesRow: { flexDirection: 'row', justifyContent: 'space-between' },
  packageCard: { width: (width - 56) / 3, paddingVertical: 16, paddingHorizontal: 8, borderRadius: 16, alignItems: 'center', position: 'relative' },
  popularPackage: { marginTop: -8 },
  popularBadge: { position: 'absolute', top: -10, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  popularText: { color: '#fff', fontSize: 9, fontWeight: '700' },
  savingsBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginBottom: 8 },
  savingsText: { fontSize: 10, fontWeight: '600' },
  packageTitle: { fontSize: 14, fontWeight: '600', marginBottom: 4 },
  priceContainer: { alignItems: 'center' },
  packagePrice: { fontSize: 20, fontWeight: '800' },
  packagePeriod: { fontSize: 10 },
  monthlyEquivalent: { fontSize: 10, marginTop: 4 },
  selectedCheck: { position: 'absolute', bottom: -8, width: 24, height: 24, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  featuresSection: { marginBottom: 30 },
  featuresCard: { borderRadius: 20, overflow: 'hidden', padding: 4 },
  featureRow: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  featureIconContainer: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  featureTitle: { fontSize: 14, fontWeight: '600' },
  featureComparison: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  freeValue: { fontSize: 11 },
  premiumValue: { fontSize: 11, fontWeight: '600' },
  testimonialsSection: { marginBottom: 30 },
  testimonialCard: { borderRadius: 20, padding: 20, alignItems: 'center' },
  testimonialStars: { flexDirection: 'row', marginBottom: 12 },
  testimonialText: { fontSize: 16, textAlign: 'center', lineHeight: 24, marginBottom: 16, fontStyle: 'italic' },
  testimonialAuthor: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  testimonialAvatar: { fontSize: 24, marginRight: 8 },
  testimonialName: { fontSize: 14, fontWeight: '500' },
  testimonialDots: { flexDirection: 'row', gap: 6 },
  testimonialDot: { width: 6, height: 6, borderRadius: 3 },
  guaranteeSection: { marginBottom: 20 },
  guaranteeCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, gap: 12 },
  guaranteeText: { flex: 1 },
  guaranteeTitle: { fontSize: 14, fontWeight: '600' },
  guaranteeSubtitle: { fontSize: 12, marginTop: 2 },
  ctaContainer: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  ctaBlur: { padding: 16 },
  ctaButton: { borderRadius: 16, overflow: 'hidden', shadowColor: '#F47B64', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 12 },
  ctaGradient: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 18, gap: 8 },
  ctaText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  ctaSubtext: { textAlign: 'center', fontSize: 12, marginTop: 8 },
  premiumActiveContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  crownContainer: { marginBottom: 24 },
  crownGradient: { width: 120, height: 120, borderRadius: 60, justifyContent: 'center', alignItems: 'center', shadowColor: '#FFD700', shadowOffset: { width: 0, height: 12 }, shadowOpacity: 0.5, shadowRadius: 20, elevation: 16 },
  premiumActiveTitle: { fontSize: 28, fontWeight: '800', marginBottom: 8 },
  premiumActiveSubtitle: { fontSize: 16, textAlign: 'center', marginBottom: 32 },
  backButton: { paddingHorizontal: 32, paddingVertical: 16, borderRadius: 16 },
  backButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  modalOverlay: { ...StyleSheet.absoluteFillObject, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalBlur: { width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', padding: 20 },
  modalContent: { width: '100%', maxWidth: 340, padding: 32, borderRadius: 24, alignItems: 'center' },
  modalTitle: { fontSize: 22, fontWeight: '700', marginTop: 16, marginBottom: 8 },
  modalSubtitle: { fontSize: 14, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  modalButton: { width: '100%', paddingVertical: 16, borderRadius: 12, alignItems: 'center', marginBottom: 12 },
  modalButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  modalCancelButton: { paddingVertical: 12 },
  modalCancelText: { fontSize: 14 },
});
