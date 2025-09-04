import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface Playdate {
  id: string;
  match_id: string;
  scheduled_for: string;
  location_name: string;
  latitude?: number;
  longitude?: number;
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  created_by_dog_id: string;
  created_at: string;
  updated_at: string;
}

export const usePlaydates = () => {
  const { user } = useAuth();
  const [playdates, setPlaydates] = useState<Playdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setPlaydates([]);
      setLoading(false);
      return;
    }

    const fetchPlaydates = async () => {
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
          setPlaydates([]);
          setLoading(false);
          return;
        }

        // Get matches involving user's dogs, then get playdates for those matches
        const { data: matches, error: matchesError } = await supabase
          .from('matches')
          .select('id')
          .or(`dog_1_id.in.(${dogIds.join(',')}),dog_2_id.in.(${dogIds.join(',')})`)

        if (matchesError) throw matchesError;

        const matchIds = matches?.map(match => match.id) || [];

        if (matchIds.length === 0) {
          setPlaydates([]);
          setLoading(false);
          return;
        }

        const { data, error } = await supabase
          .from('playdates')
          .select('*')
          .in('match_id', matchIds)
          .order('scheduled_for', { ascending: true });

        if (error) throw error;
        setPlaydates(data || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch playdates');
      } finally {
        setLoading(false);
      }
    };

    fetchPlaydates();

    // Set up realtime listener for playdate updates
    const channel = supabase
      .channel('playdates-changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'playdates'
      }, () => {
        fetchPlaydates(); // Refetch when any playdate changes
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const createPlaydate = async (
    matchId: string,
    createdByDogId: string,
    scheduledFor: string,
    locationName: string,
    latitude?: number,
    longitude?: number,
    notes?: string
  ) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { data, error } = await supabase
        .from('playdates')
        .insert([{
          match_id: matchId,
          created_by_dog_id: createdByDogId,
          scheduled_for: scheduledFor,
          location_name: locationName,
          latitude: latitude,
          longitude: longitude,
          notes: notes,
          status: 'pending'
        }])
        .select()
        .single();

      if (error) throw error;

      setPlaydates(prev => [...prev, data]);
      return { data, error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to create playdate';
      return { data: null, error };
    }
  };

  const updatePlaydateStatus = async (
    playdateId: string,
    status: 'pending' | 'confirmed' | 'completed' | 'cancelled'
  ) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { data, error } = await supabase
        .from('playdates')
        .update({ status })
        .eq('id', playdateId)
        .select()
        .single();

      if (error) throw error;

      setPlaydates(prev => prev.map(playdate => 
        playdate.id === playdateId ? { ...playdate, ...data } : playdate
      ));

      return { data, error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to update playdate status';
      return { data: null, error };
    }
  };

  const updatePlaydate = async (playdateId: string, updates: Partial<Playdate>) => {
    if (!user) return { error: 'No user logged in' };

    try {
      const { data, error } = await supabase
        .from('playdates')
        .update(updates)
        .eq('id', playdateId)
        .select()
        .single();

      if (error) throw error;

      setPlaydates(prev => prev.map(playdate => 
        playdate.id === playdateId ? { ...playdate, ...data } : playdate
      ));

      return { data, error: null };
    } catch (err) {
      const error = err instanceof Error ? err.message : 'Failed to update playdate';
      return { data: null, error };
    }
  };

  return {
    playdates,
    loading,
    error,
    createPlaydate,
    updatePlaydateStatus,
    updatePlaydate,
  };
};