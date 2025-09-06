import { useState, useEffect, useCallback } from 'react';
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

  const fetchMatches = useCallback(async () => {
    if (!user) {
      setMatches([]);
      setStats({ newMatches: 0, totalMatches: 0, scheduledPlaydates: 0 });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('Matches: Starting fetch for user:', user.id);
      
      // Step 1: Get user's dog IDs
      const { data: userDogs, error: dogsError } = await supabase
        .from('dogs')
        .select('id')
        .eq('owner_id', user.id)
        .eq('is_active', true);

      if (dogsError) {
        console.error('Matches: Error fetching user dogs:', dogsError);
        throw dogsError;
      }

      const dogIds = userDogs?.map(dog => dog.id) || [];
      console.log('Matches: User dog IDs:', dogIds);

      if (dogIds.length === 0) {
        setMatches([]);
        setStats({ newMatches: 0, totalMatches: 0, scheduledPlaydates: 0 });
        setLoading(false);
        return;
      }

      // Step 2: Fetch matches without nested joins
      const { data: matchData, error: matchError } = await supabase
        .from('matches')
        .select('*')
        .or(`dog_1_id.in.(${dogIds.map(id => `"${id}"`).join(',')}),dog_2_id.in.(${dogIds.map(id => `"${id}"`).join(',')})`)
        .order('created_at', { ascending: false });

      if (matchError) {
        console.error('Matches: Error fetching matches:', matchError);
        throw matchError;
      }

      console.log('Matches: Fetched matches:', matchData?.length || 0);

      if (!matchData || matchData.length === 0) {
        setMatches([]);
        setStats({ newMatches: 0, totalMatches: 0, scheduledPlaydates: 0 });
        setLoading(false);
        return;
      }

      // Step 3: Get other dog IDs (counterparts)
      const otherDogIds = matchData.map(match => {
        return dogIds.includes(match.dog_1_id) ? match.dog_2_id : match.dog_1_id;
      });

      console.log('Matches: Other dog IDs:', otherDogIds.length);

      // Step 4: Fetch all other dogs
      const { data: dogsData, error: otherDogsError } = await supabase
        .from('dogs')
        .select('*')
        .in('id', otherDogIds);

      if (otherDogsError) {
        console.error('Matches: Error fetching other dogs:', otherDogsError);
        throw otherDogsError;
      }

      // Step 5: Fetch profiles for other dogs
      const otherOwnerIds = dogsData?.map(dog => dog.owner_id) || [];
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('user_id, first_name, last_name, location')
        .in('user_id', otherOwnerIds);

      if (profilesError) {
        console.error('Matches: Error fetching profiles:', profilesError);
        throw profilesError;
      }

      // Step 6: Fetch photos for other dogs
      const { data: photosData, error: photosError } = await supabase
        .from('dog_photos')
        .select('*')
        .in('dog_id', otherDogIds)
        .order('is_primary', { ascending: false })
        .order('order_index', { ascending: true });

      if (photosError) {
        console.error('Matches: Error fetching photos:', photosError);
        throw photosError;
      }

      // Step 7: Fetch latest messages for all matches
      const matchIds = matchData.map(m => m.id);
      const latestMessagesPromises = matchIds.map(async (matchId) => {
        const { data } = await supabase
          .from('messages')
          .select('*')
          .eq('match_id', matchId)
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();
        return { matchId, message: data };
      });

      const latestMessagesResults = await Promise.all(latestMessagesPromises);
      const latestMessagesMap = new Map(latestMessagesResults.map(r => [r.matchId, r.message]));

      // Step 8: Fetch unread counts for all matches
      const unreadCountsPromises = matchIds.map(async (matchId) => {
        const { count } = await supabase
          .from('messages')
          .select('id', { count: 'exact' })
          .eq('match_id', matchId)
          .eq('is_read', false)
          .not('sender_dog_id', 'in', `(${dogIds.map(id => `"${id}"`).join(',')})`);
        return { matchId, count: count || 0 };
      });

      const unreadCountsResults = await Promise.all(unreadCountsPromises);
      const unreadCountsMap = new Map(unreadCountsResults.map(r => [r.matchId, r.count]));

      // Step 9: Fetch playdates for all matches
      const { data: playdatesData, error: playdatesError } = await supabase
        .from('playdates')
        .select('match_id')
        .in('match_id', matchIds)
        .in('status', ['pending', 'confirmed']);

      if (playdatesError) {
        console.error('Matches: Error fetching playdates:', playdatesError);
      }

      const playdateMatchIds = new Set(playdatesData?.map(p => p.match_id) || []);

      // Step 10: Stitch everything together
      const processedMatches: MatchWithProfile[] = matchData.map((match: any) => {
        const otherDogId = dogIds.includes(match.dog_1_id) ? match.dog_2_id : match.dog_1_id;
        const otherDog = dogsData?.find(dog => dog.id === otherDogId);
        
        if (!otherDog) return null;

        const profile = profilesData?.find(p => p.user_id === otherDog.owner_id);
        const dogPhotos = (photosData || []).filter(photo => photo.dog_id === otherDogId);
        
        const sortedPhotos = dogPhotos.sort((a: any, b: any) => {
          if (a.is_primary && !b.is_primary) return -1;
          if (!a.is_primary && b.is_primary) return 1;
          return (a.order_index ?? 0) - (b.order_index ?? 0);
        });

        return {
          ...match,
          matched_dog: {
            ...otherDog,
            photos: sortedPhotos,
            profiles: profile || { first_name: '', last_name: '', location: null }
          },
          latest_message: latestMessagesMap.get(match.id) || null,
          unread_count: unreadCountsMap.get(match.id) || 0,
          has_playdate: playdateMatchIds.has(match.id)
        };
      }).filter(match => match !== null) as MatchWithProfile[];

      console.log('Matches: Processed matches:', processedMatches.length);
      
      // Calculate stats
      const now = new Date();
      const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      
      const newMatches = processedMatches.filter(match => 
        new Date(match.created_at) > oneDayAgo
      ).length;

      const scheduledPlaydates = playdatesData?.length || 0;

      setMatches(processedMatches);
      setStats({
        newMatches,
        totalMatches: processedMatches.length,
        scheduledPlaydates
      });

    } catch (err) {
      console.error('Matches: Fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch matches');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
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
  }, [fetchMatches]);

  const refreshMatches = useCallback(async () => {
    await fetchMatches();
  }, [fetchMatches]);

  return {
    matches,
    stats,
    loading,
    error,
    refreshMatches
  };
};