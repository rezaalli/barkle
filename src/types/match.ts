export interface MatchProfile {
  id: string;
  name: string;
  breed: string;
  age: number;
  bio: string;
  photo: string;
  distance: number;
  isOnline: boolean;
  lastSeen?: Date;
}

export interface Match {
  id: string;
  profile: MatchProfile;
  matchedAt: Date;
  lastMessageAt?: Date;
  isNewMatch: boolean;
  hasUnreadMessages: boolean;
  messageCount: number;
  status: 'new' | 'chatting' | 'playdate_scheduled' | 'super_like' | 'inactive';
  playdateInfo?: {
    scheduledFor: Date;
    location: string;
    status: 'confirmed' | 'pending' | 'completed';
  };
  isSuperLike?: boolean;
}

export interface MatchStats {
  newMatches: number;
  totalMatches: number;
  scheduledPlaydates: number;
}