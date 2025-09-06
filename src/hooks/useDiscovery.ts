import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface DiscoverableDog {
  id: string;
  owner_id: string;
  name: string;
  breed: string;
  age: number;
  bio?: string;
  energy_level: 'low' | 'medium' | 'high';
  size: 'small' | 'medium' | 'large';
  traits?: string[];
  favorite_treats?: string;
  is_verified: boolean;
  latitude?: number;
  longitude?: number;
  created_at: string;
  updated_at: string;
  photos: Array<{
    id: string;
    photo_url: string;
    is_primary: boolean;
    order_index: number;
  }>;
  distance?: number;
}

export const useDiscovery = () => {
  const { user } = useAuth();
  const [dogs, setDogs] = useState<DiscoverableDog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Get user's location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn('Location access denied:', error);
          // Continue without location - just won't have distance filtering
        }
      );
    }
  }, []);

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 3959; // Earth's radius in miles
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return Math.round(R * c);
  };

  const fetchDiscoverableDogs = useCallback(async () => {
    if (!user) {
      setDogs([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      console.log('Discovery: Starting fetch for user:', user.id);
      
      // Step 1: Get user's own dog IDs to exclude them
      const { data: userDogs, error: userDogsError } = await supabase
        .from('dogs')
        .select('id')
        .eq('owner_id', user.id);

      if (userDogsError) {
        console.error('Discovery: Error fetching user dogs:', userDogsError);
        throw userDogsError;
      }

      const userDogIds = userDogs?.map(dog => dog.id) || [];
      console.log('Discovery: User dog IDs:', userDogIds);

      // Step 2: Get swiped dog IDs to exclude
      let swipedDogIds: string[] = [];
      if (userDogIds.length > 0) {
        const { data: swipedDogs, error: swipeError } = await supabase
          .from('swipe_actions')
          .select('swiped_dog_id')
          .in('swiper_dog_id', userDogIds);

        if (swipeError) {
          console.error('Discovery: Error fetching swipe actions:', swipeError);
          throw swipeError;
        }

        swipedDogIds = swipedDogs?.map(swipe => swipe.swiped_dog_id) || [];
        console.log('Discovery: Swiped dog IDs:', swipedDogIds.length);
      }

      // Step 3: Fetch dogs without nested relationships
      let dogsQuery = supabase
        .from('dogs')
        .select('*')
        .eq('is_active', true)
        .neq('owner_id', user.id);

      // Exclude swiped dogs
      if (swipedDogIds.length > 0) {
        dogsQuery = dogsQuery.not('id', 'in', `(${swipedDogIds.map(id => `"${id}"`).join(',')})`);
      }

      const { data: dogsData, error: dogsError } = await dogsQuery
        .order('created_at', { ascending: false })
        .limit(50);

      if (dogsError) {
        console.error('Discovery: Error fetching dogs:', dogsError);
        throw dogsError;
      }

      console.log('Discovery: Fetched dogs:', dogsData?.length || 0);

      if (!dogsData || dogsData.length === 0) {
        setDogs([]);
        setLoading(false);
        return;
      }

      // Step 4: Fetch photos for all dogs
      const dogIds = dogsData.map(dog => dog.id);
      const { data: photosData, error: photosError } = await supabase
        .from('dog_photos')
        .select('*')
        .in('dog_id', dogIds)
        .order('is_primary', { ascending: false })
        .order('order_index', { ascending: true });

      if (photosError) {
        console.error('Discovery: Error fetching photos:', photosError);
        throw photosError;
      }

      console.log('Discovery: Fetched photos:', photosData?.length || 0);

      // Step 5: Stitch photos into dogs
      const processedDogs: DiscoverableDog[] = dogsData.map((dog: any) => {
        const dogPhotos = (photosData || []).filter(photo => photo.dog_id === dog.id);
        
        const sortedPhotos = dogPhotos.sort((a: any, b: any) => {
          if (a.is_primary && !b.is_primary) return -1;
          if (!a.is_primary && b.is_primary) return 1;
          return (a.order_index ?? 0) - (b.order_index ?? 0);
        });

        const processedDog: DiscoverableDog = {
          ...dog,
          photos: sortedPhotos,
        };

        // Calculate distance if both user and dog have location
        if (userLocation && dog.latitude && dog.longitude) {
          processedDog.distance = calculateDistance(
            userLocation.lat,
            userLocation.lng,
            dog.latitude,
            dog.longitude
          );
        }

        return processedDog;
      });

      // Sort boosted first (placeholder), then by distance, then by created date
      processedDogs.sort((a, b) => {
        const aIsBoosted = false;
        const bIsBoosted = false;
        if (aIsBoosted && !bIsBoosted) return -1;
        if (!aIsBoosted && bIsBoosted) return 1;
        if (typeof a.distance === 'number' && typeof b.distance === 'number') {
          return a.distance - b.distance;
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });

      console.log('Discovery: Processed dogs:', processedDogs.length);
      setDogs(processedDogs);
    } catch (err) {
      console.error('Discovery: Fetch error:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch dogs');
    } finally {
      setLoading(false);
    }
  }, [user, userLocation]);

  useEffect(() => {
    fetchDiscoverableDogs();
  }, [fetchDiscoverableDogs]);

  const refreshDogs = useCallback(async () => {
    await fetchDiscoverableDogs();
  }, [fetchDiscoverableDogs]);

  return {
    dogs,
    loading,
    error,
    refreshDogs,
    userLocation,
  };
};