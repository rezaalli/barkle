import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';

interface PremiumStatus {
  subscribed: boolean;
  subscription_tier?: string;
  subscription_end?: string;
  boosts_remaining?: number;
  loading: boolean;
  error?: string;
}

export const usePremium = () => {
  const { user } = useAuth();
  const [premiumStatus, setPremiumStatus] = useState<PremiumStatus>({
    subscribed: false,
    loading: true
  });

  const checkSubscription = async () => {
    if (!user) {
      setPremiumStatus({ subscribed: false, loading: false });
      return;
    }

    try {
      setPremiumStatus(prev => ({ ...prev, loading: true, error: undefined }));
      
      const { data, error } = await supabase.functions.invoke('check-subscription');
      
      if (error) throw error;
      
      setPremiumStatus({
        subscribed: data.subscribed || false,
        subscription_tier: data.subscription_tier,
        subscription_end: data.subscription_end,
        boosts_remaining: data.boosts_remaining || 0,
        loading: false
      });
    } catch (error) {
      console.error('Error checking subscription:', error);
      setPremiumStatus({
        subscribed: false,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to check subscription'
      });
    }
  };

  const createCheckout = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('create-checkout');
      if (error) throw error;
      
      // Open checkout in new tab
      window.open(data.url, '_blank');
    } catch (error) {
      console.error('Error creating checkout:', error);
      throw error;
    }
  };

  const useBoost = async (dogId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('use-boost', {
        body: { dogId }
      });
      
      if (error) throw error;
      
      // Update local state
      setPremiumStatus(prev => ({
        ...prev,
        boosts_remaining: data.boosts_remaining
      }));
      
      return { success: true, boosts_remaining: data.boosts_remaining };
    } catch (error) {
      console.error('Error using boost:', error);
      throw error;
    }
  };

  useEffect(() => {
    checkSubscription();
  }, [user]);

  return {
    ...premiumStatus,
    checkSubscription,
    createCheckout,
    useBoost,
    isPremium: premiumStatus.subscribed
  };
};