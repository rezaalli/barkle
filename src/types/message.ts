export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  content: string;
  timestamp: Date;
  isRead: boolean;
  type: 'text' | 'image' | 'location' | 'playdate';
}

export interface ChatMatch {
  id: string;
  dogId: string;
  dogName: string;
  dogPhoto: string;
  isOnline: boolean;
  lastSeen?: Date;
  matchedDate: Date;
  messages: Message[];
}