import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface ThirdPartyOffer {
  id: string;
  title: string;
  description: string;
  partner_name: string;
  category: string;
  discount_amount?: string;
  promo_code?: string;
  terms?: string;
  expires_at?: string;
  image_url?: string;
  partner_url?: string;
  is_active: boolean;
}

export const useThirdPartyOffers = () => {
  const { user } = useAuth();
  const [offers, setOffers] = useState<ThirdPartyOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOffers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('third_party_offers')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOffers(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch offers');
      console.error('Error fetching offers:', err);
    } finally {
      setLoading(false);
    }
  };

  const redeemOffer = async (offerId: string) => {
    if (!user) throw new Error('User not authenticated');
    
    try {
      const { error } = await supabase
        .from('user_perk_redemptions')
        .insert({
          user_id: user.id,
          offer_id: offerId,
          perk_type: 'third_party_offer'
        });

      if (error) throw error;
      return { success: true };
    } catch (err) {
      console.error('Error redeeming offer:', err);
      throw err;
    }
  };

  useEffect(() => {
    fetchOffers();
  }, []);

  return {
    offers,
    loading,
    error,
    fetchOffers,
    redeemOffer
  };
};