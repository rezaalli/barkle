import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, Heart, Crown, Zap } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { SwipeCardAdapter } from '@/components/SwipeCardAdapter';
import { usePremium } from '@/hooks/usePremium';
import { PaywallModal } from './PaywallModal';

interface LikedDog {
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

export const WhoLikedYouTab = () => {
  const { user } = useAuth();
  const { isPremium } = usePremium();
  const [likedDogs, setLikedDogs] = useState<LikedDog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    if (!isPremium) {
      setLoading(false);
      return;
    }

    fetchLikedDogs();
  }, [user, isPremium]);

  const fetchLikedDogs = async () => {
    if (!user) return;

    try {
      // Get user's dogs first
      const { data: userDogs, error: userDogsError } = await supabase
        .from('dogs')
        .select('id')
        .eq('owner_id', user.id)
        .eq('is_active', true);

      if (userDogsError) throw userDogsError;
      
      const userDogIds = userDogs.map(dog => dog.id);
      
      if (userDogIds.length === 0) {
        setLikedDogs([]);
        return;
      }

      // Find dogs that liked user's dogs
      const { data: swipeData, error: swipeError } = await supabase
        .from('swipe_actions')
        .select(`
          swiper_dog_id,
          dogs!swiper_dog_id (
            id,
            owner_id,
            name,
            breed,
            age,
            bio,
            energy_level,
            size,
            traits,
            favorite_treats,
            is_verified,
            latitude,
            longitude,
            created_at,
            updated_at,
            dog_photos (
              id,
              photo_url,
              is_primary,
              order_index
            )
          )
        `)
        .in('swiped_dog_id', userDogIds)
        .in('swipe_type', ['like', 'super_like']);

      if (swipeError) throw swipeError;

      // Process the data to match our interface
      const processedDogs: LikedDog[] = swipeData
        .map(item => {
          const dog = item.dogs as any;
          if (!dog) return null;

          const processedDog: LikedDog = {
            id: dog.id,
            owner_id: dog.owner_id,
            name: dog.name,
            breed: dog.breed,
            age: dog.age,
            bio: dog.bio,
            energy_level: dog.energy_level,
            size: dog.size,
            traits: dog.traits,
            favorite_treats: dog.favorite_treats,
            is_verified: dog.is_verified,
            latitude: dog.latitude,
            longitude: dog.longitude,
            created_at: dog.created_at,
            updated_at: dog.updated_at,
            photos: dog.dog_photos || []
          };
          return processedDog;
        })
        .filter((dog): dog is LikedDog => dog !== null);

      setLikedDogs(processedDogs);
    } catch (error) {
      console.error('Error fetching liked dogs:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isPremium) {
    return (
      <>
        <div className="text-center py-12 px-6">
          <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Eye className="h-10 w-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold mb-2">See Who Liked You</h2>
          <p className="text-muted-foreground mb-6 max-w-sm mx-auto">
            Discover which dogs are already interested in your pup! Skip the guessing and connect with mutual interests.
          </p>
          
          <div className="grid grid-cols-2 gap-4 mb-6 max-w-xs mx-auto">
            <div className="p-4 bg-gradient-to-br from-pink-50 to-red-50 rounded-lg border">
              <Heart className="h-6 w-6 text-red-500 mx-auto mb-2" />
              <p className="text-sm font-medium">Instant Matches</p>
            </div>
            <div className="p-4 bg-gradient-to-br from-amber-50 to-orange-50 rounded-lg border">
              <Zap className="h-6 w-6 text-amber-500 mx-auto mb-2" />
              <p className="text-sm font-medium">Save Time</p>
            </div>
          </div>

          <Button onClick={() => setShowPaywall(true)} size="lg" className="h-12">
            <Crown className="h-4 w-4 mr-2" />
            Upgrade to Premium
          </Button>
        </div>

        <PaywallModal 
          isOpen={showPaywall}
          onClose={() => setShowPaywall(false)}
          feature="See Who Liked You"
        />
      </>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-8 h-8 border-2 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">Finding dogs who liked you...</p>
      </div>
    );
  }

  if (likedDogs.length === 0) {
    return (
      <div className="text-center py-12">
        <Eye className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-xl font-semibold mb-2">No likes yet</h2>
        <p className="text-muted-foreground">
          Keep swiping! Dogs who like your pup will appear here.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Eye className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">Dogs Who Liked You</h2>
          <Badge variant="default" className="text-xs">
            {likedDogs.length}
          </Badge>
        </div>
        <Badge variant="secondary" className="text-xs">
          <Crown className="h-3 w-3 mr-1" />
          Premium
        </Badge>
      </div>

      <div className="grid gap-4">
        {likedDogs.map((dog) => (
          <Card key={dog.id} className="overflow-hidden">
            <CardContent className="p-4">
              <SwipeCardAdapter dog={dog} />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};