import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from './AuthContext';
import { SubscriptionService } from '../services/subscriptionService';

const PREMIUM_KEY = '@delaynt_is_premium';

interface PremiumContextType {
  isPremium: boolean;
  loading: boolean;
  // Call to refresh the premium status from Firestore
  refresh: () => Promise<void>;
  // Locally mark user as premium (also updates Firestore when signed in)
  setPremium: (value: boolean) => Promise<void>;
}

const PremiumContext = createContext<PremiumContextType | undefined>(undefined);

export const PremiumProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [isPremium, setIsPremium] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  const loadFromStorage = async () => {
    try {
      const raw = await AsyncStorage.getItem(PREMIUM_KEY);
      if (raw === 'true') setIsPremium(true);
      else setIsPremium(false);
    } catch (e) {
      console.error('Error reading premium flag from storage', e);
      setIsPremium(false);
    }
  };

  const refresh = async () => {
    setLoading(true);
    try {
      if (!isAuthenticated || !user) {
        // Not signed in — fallback to local cache only
        await loadFromStorage();
        setLoading(false);
        return;
      }

      const remote = await SubscriptionService.checkPremiumStatus(user.uid);
      setIsPremium(remote);
      await AsyncStorage.setItem(PREMIUM_KEY, remote ? 'true' : 'false');
    } catch (error) {
      console.error('Error refreshing premium status:', error);
      await loadFromStorage();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // On mount, load cached flag and then refresh from server when available
    let mounted = true;
    (async () => {
      await loadFromStorage();
      if (mounted) await refresh();
    })();
    return () => { mounted = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // When auth changes, refresh premium status from Firestore
    (async () => { await refresh(); })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAuthenticated]);

  const setPremium = async (value: boolean) => {
    try {
      setIsPremium(value);
      await AsyncStorage.setItem(PREMIUM_KEY, value ? 'true' : 'false');

      // If user is signed-in, persist to Firestore so status is available cross-device
      if (isAuthenticated && user) {
        await SubscriptionService.setPremiumStatus(value);
      }
    } catch (error) {
      console.error('Error setting premium flag:', error);
    }
  };

  return (
    <PremiumContext.Provider value={{ isPremium, loading, refresh, setPremium }}>
      {children}
    </PremiumContext.Provider>
  );
};

export const usePremium = () => {
  const ctx = useContext(PremiumContext);
  if (!ctx) throw new Error('usePremium must be used within PremiumProvider');
  return ctx;
};

export default PremiumContext;
