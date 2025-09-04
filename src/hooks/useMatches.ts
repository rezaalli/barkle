import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Match {
  id: string;
  dog_1_id: string;
  dog_2_id: string;
  is_super_match: boolean;
  created_at: string;
}

interface SwipeAction {
  id: string;
  swiper_dog_id: string;
  swiped_dog_id: string;
  swipe_type: 'like' | 'dislike' | 'super_like';
  created_at: string;
}

export const useMatches = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setMatches([]);
      setLoading(false);
      return;
    }

    const fetchMatches = async () => {
      try {
        // Get user's dog IDs first
        const { data: userDogs, error: dogsError } = await supabase
          .from('dogs')
          .select('id')
          .eq('owner_id', user.id)
          .eq('is_active', true);

        if (dogsError) throw dogsError;

        const dogIds = userDogs?.map(dog => dog.id) || [];

        if (dogIds.length === 0) {
          setMatches([]);
          setLoading(false);
          return;
        }

        // Get matches involving user's dogs
        const { data, error } = await supabase
          .from('matches')
          .select('*')
          .or(`dog_1_id.in.(${dogIds.join(',')}),dog_2_id.in.(${dogIds.join(',')})`)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setMatches(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch matches');
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();

    // Set up realtime listener for new matches
    const channel = supabase
      .channel('matches-changes')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'matches'
      }, (payload) => {
        const newMatch = payload.new as Match;
        // Check if this match involves user's dogs
        fetchMatches();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  return {
    matches,
    loading,
    error,
  };
};

export const useSwipe = () => {
  const { user } = useAuth();

  const swipeOnDog = async (
    swiperDogId: string, 
    swipedDogId: string, 
    swipeType: 'like' | 'dislike' | 'super_like'
  ) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { data, error } = await supabase
        .from('swipe_actions')
        .insert([{
          swiper_dog_id: swiperDogId,
          swiped_dog_id: swipedDogId,
          swipe_type: swipeType
        }])
        .select()
        .single();

      if (error) {
        if (error.code === '23505') { // Unique constraint violation
          return { error: 'You have already swiped on this dog' };
        }
        throw error;
      }

      return { data, error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to record swipe';
      return { data: null, error };
    }
  };

  const getSwipeHistory = async (dogId: string) => {
    if (!user) return { data: [], error: 'No user logged in' };

    try {
      const { data, error } = await supabase
        .from('swipe_actions')
        .select('*')
        .eq('swiper_dog_id', dogId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return { data: data || [], error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to fetch swipe history';
      return { data: [], error };
    }
  };

  return {
    swipeOnDog,
    getSwipeHistory,
  };
};