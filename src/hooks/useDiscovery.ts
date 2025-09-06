import { useState, useEffect } from 'react';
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

  useEffect(() => {
    if (!user) {
      setDogs([]);
      setLoading(false);
      return;
    }

    const fetchDiscoverableDogs = async () => {
      try {
        // Get user's own dog IDs to exclude them
        const { data: userDogs, error: userDogsError } = await supabase
          .from('dogs')
          .select('id')
          .eq('owner_id', user.id);

        if (userDogsError) throw userDogsError;

        const userDogIds = userDogs?.map(dog => dog.id) || [];

        // Get dogs that haven't been swiped on by any of the user's dogs
        let query = supabase
          .from('dogs')
          .select(`
            *,
            dog_photos!inner (
              id,
              photo_url,
              is_primary,
              order_index
            )
          `)
          .eq('is_active', true)
          .neq('owner_id', user.id); // Exclude user's own dogs

        // If user has dogs, exclude dogs already swiped on
        if (userDogIds.length > 0) {
          // Get swiped dog IDs
          const { data: swipedDogs, error: swipeError } = await supabase
            .from('swipe_actions')
            .select('swiped_dog_id')
            .in('swiper_dog_id', userDogIds);

          if (swipeError) throw swipeError;

          const swipedDogIds = swipedDogs?.map(swipe => swipe.swiped_dog_id) || [];
          
          if (swipedDogIds.length > 0) {
            query = query.not('id', 'in', `(${swipedDogIds.join(',')})`);
          }
        }

        const { data: dogsData, error } = await query
          .order('created_at', { ascending: false })
          .limit(50);

        if (error) throw error;

        // Process the data to group photos by dog
        const processedDogs: DiscoverableDog[] = [];
        const dogMap = new Map();

        dogsData?.forEach((item: any) => {
          if (!dogMap.has(item.id)) {
            dogMap.set(item.id, {
              ...item,
              photos: []
            });
          }
          
          const dog = dogMap.get(item.id);
          if (item.dog_photos) {
            dog.photos.push(item.dog_photos);
          }
        });

        dogMap.forEach((dog) => {
          // Sort photos by order_index and is_primary
          dog.photos.sort((a: any, b: any) => {
            if (a.is_primary && !b.is_primary) return -1;
            if (!a.is_primary && b.is_primary) return 1;
            return a.order_index - b.order_index;
          });

          // Calculate distance if both user and dog have location
          if (userLocation && dog.latitude && dog.longitude) {
            dog.distance = calculateDistance(
              userLocation.lat, 
              userLocation.lng, 
              dog.latitude, 
              dog.longitude
            );
          }

          processedDogs.push(dog);
        });

        // Sort by boost status first, then distance/created date
        processedDogs.sort((a, b) => {
          // Check if dogs are boosted (placeholder logic - in real app would check boost redemptions)
          const aIsBoosted = false; // TODO: Check actual boost status from user_perk_redemptions
          const bIsBoosted = false; // TODO: Check actual boost status from user_perk_redemptions
          
          // Boosted dogs come first
          if (aIsBoosted && !bIsBoosted) return -1;
          if (!aIsBoosted && bIsBoosted) return 1;
          
          // Then sort by distance if available
          if (a.distance && b.distance) {
            return a.distance - b.distance;
          }
          
          // Finally by created date (newest first)
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
        });

        setDogs(processedDogs);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch dogs');
      } finally {
        setLoading(false);
      }
    };

    fetchDiscoverableDogs();
  }, [user, userLocation]);

  const refreshDogs = async () => {
    setLoading(true);
    // Re-trigger the effect by updating a dependency
    setDogs([]);
    // The useEffect will handle refetching
  };

  return {
    dogs,
    loading,
    error,
    refreshDogs,
    userLocation,
  };
};