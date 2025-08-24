export interface DogProfile {
  id: string;
  name: string;
  age: number;
  breed: string;
  bio: string;
  photos: string[];
  distance: number;
  energyLevel: 'low' | 'medium' | 'high';
  size: 'small' | 'medium' | 'large';
  traits: string[];
  favoriteTreats: string;
  isVerified: boolean;
  ownerId: string;
}

export interface SwipeAction {
  type: 'like' | 'dislike' | 'superlike';
  dogId: string;
}

export interface Match {
  id: string;
  userDogId: string;
  matchedDogId: string;
  timestamp: Date;
  isRead: boolean;
}