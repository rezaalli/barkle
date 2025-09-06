import { SwipeCard } from "./SwipeCard";
import { DogProfile } from "@/types/dog";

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

interface SwipeCardAdapterProps {
  dog: DiscoverableDog;
  className?: string;
  isBoosted?: boolean;
}

export const SwipeCardAdapter = ({ dog, className, isBoosted = false }: SwipeCardAdapterProps) => {
  // Safely adapt DiscoverableDog to DogProfile format with fallbacks
  const photosArr = (dog.photos ?? [])
    .map((photo) => photo?.photo_url)
    .filter((url): url is string => Boolean(url));
  if (photosArr.length === 0) {
    photosArr.push('/placeholder.svg');
  }

  const adaptedDog: DogProfile = {
    id: dog.id,
    name: dog.name,
    age: dog.age,
    breed: dog.breed,
    bio: dog.bio || '',
    photos: photosArr,
    distance: typeof dog.distance === 'number' ? dog.distance : 0,
    energyLevel: dog.energy_level,
    size: dog.size,
    traits: dog.traits || [],
    favoriteTreats: dog.favorite_treats || '',
    isVerified: !!dog.is_verified,
    ownerId: dog.owner_id,
  };

  return <SwipeCard dog={adaptedDog} className={className} isBoosted={isBoosted} />;
};