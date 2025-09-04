import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface MatchWithProfile {
  id: string;
  dog_1_id: string;
  dog_2_id: string;
  is_super_match: boolean;
  created_at: string;
  matched_dog: {
    id: string;
    name: string;
    breed: string;
    age: number;
    bio?: string;
    is_verified: boolean;
    photos: Array<{
      photo_url: string;
      is_primary: boolean;
    }>;
    profiles: {
      first_name: string;
      last_name: string;
      location?: string;
    };
  };
  latest_message?: {
    id: string;
    content?: string;
    message_type: string;
    created_at: string;
    is_read: boolean;
    sender_dog_id: string;
  };
  unread_count: number;
  has_playdate: boolean;
}

interface MatchStats {
  newMatches: number;
  totalMatches: number;
  scheduledPlaydates: number;
}

export const useMatchesWithProfiles = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<MatchWithProfile[]>([]);
  const [stats, setStats] = useState<MatchStats>({ newMatches: 0, totalMatches: 0, scheduledPlaydates: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setMatches([]);
      setStats({ newMatches: 0, totalMatches: 0, scheduledPlaydates: 0 });
      setLoading(false);
      return;
    }

    const fetchMatches = async () => {
      try {
        // Get user's dog IDs
        const { data: userDogs, error: dogsError } = await supabase
          .from('dogs')
          .select('id')
          .eq('owner_id', user.id)
          .eq('is_active', true);

        if (dogsError) throw dogsError;

        const dogIds = userDogs?.map(dog => dog.id) || [];

        if (dogIds.length === 0) {
          setMatches([]);
          setStats({ newMatches: 0, totalMatches: 0, scheduledPlaydates: 0 });
          setLoading(false);
          return;
        }

        // Fetch matches with related dog and profile information
        const { data: matchData, error: matchError } = await supabase
          .from('matches')
          .select(`
            *,
            dog1:dogs!matches_dog_1_id_fkey (
              id,
              name,
              breed,
              age,
              bio,
              is_verified,
              owner_id,
              dog_photos (
                photo_url,
                is_primary,
                order_index
              ),
              profiles!dogs_owner_id_fkey (
                first_name,
                last_name,
                location
              )
            ),
            dog2:dogs!matches_dog_2_id_fkey (
              id,
              name,
              breed,
              age,
              bio,
              is_verified,
              owner_id,
              dog_photos (
                photo_url,
                is_primary,
                order_index
              ),
              profiles!dogs_owner_id_fkey (
                first_name,
                last_name,
                location
              )
            )
          `)
          .or(`dog_1_id.in.(${dogIds.join(',')}),dog_2_id.in.(${dogIds.join(',')})`)
          .order('created_at', { ascending: false });

        if (matchError) throw matchError;

        // Process matches to get the "other" dog and latest messages
        const processedMatches = await Promise.all(
          (matchData || []).map(async (match: any) => {
            // Determine which dog is the "other" dog (not owned by current user)
            const otherDog = dogIds.includes(match.dog_1_id) ? match.dog2 : match.dog1;
            
            if (!otherDog) return null;

            // Get latest message for this match
            const { data: latestMessage } = await supabase
              .from('messages')
              .select('*')
              .eq('match_id', match.id)
              .order('created_at', { ascending: false })
              .limit(1)
              .maybeSingle();

            // Get unread message count
            const { count: unreadCount } = await supabase
              .from('messages')
              .select('id', { count: 'exact' })
              .eq('match_id', match.id)
              .eq('is_read', false)
              .not('sender_dog_id', 'in', `(${dogIds.join(',')})`);

            // Check if there's a scheduled playdate
            const { data: playdate } = await supabase
              .from('playdates')
              .select('id')
              .eq('match_id', match.id)
              .in('status', ['pending', 'confirmed'])
              .maybeSingle();

            // Sort photos - primary first, then by order_index
            const sortedPhotos = (otherDog.dog_photos || []).sort((a: any, b: any) => {
              if (a.is_primary && !b.is_primary) return -1;
              if (!a.is_primary && b.is_primary) return 1;
              return a.order_index - b.order_index;
            });

            return {
              ...match,
              matched_dog: {
                ...otherDog,
                photos: sortedPhotos,
                profiles: otherDog.profiles
              },
              latest_message: latestMessage,
              unread_count: unreadCount || 0,
              has_playdate: !!playdate
            };
          })
        );

        const validMatches = processedMatches.filter(match => match !== null) as MatchWithProfile[];
        
        // Calculate stats
        const now = new Date();
        const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        
        const newMatches = validMatches.filter(match => 
          new Date(match.created_at) > oneDayAgo
        ).length;

        const { count: scheduledPlaydates } = await supabase
          .from('playdates')
          .select('id', { count: 'exact' })
          .in('match_id', validMatches.map(m => m.id))
          .in('status', ['pending', 'confirmed']);

        setMatches(validMatches);
        setStats({
          newMatches,
          totalMatches: validMatches.length,
          scheduledPlaydates: scheduledPlaydates || 0
        });

      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch matches');
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();

    // Set up real-time listener for new matches
    const channel = supabase
      .channel('matches-updates')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'matches'
      }, () => {
        fetchMatches(); // Refetch when new match is created
      })
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages'
      }, () => {
        fetchMatches(); // Refetch to update latest message info
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const refreshMatches = () => {
    if (user) {
      setLoading(true);
      setMatches([]);
      // This will trigger the useEffect to refetch
    }
  };

  return {
    matches,
    stats,
    loading,
    error,
    refreshMatches
  };
};