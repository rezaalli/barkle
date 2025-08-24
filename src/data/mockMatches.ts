import { Match, MatchStats } from "@/types/match";
import maxProfile from "@/assets/max-profile.jpg";
import bellaProfile from "@/assets/bella-profile.jpg";
import charlieProfile from "@/assets/charlie-profile.jpg";
import rexProfile from "@/assets/rex-profile.jpg";
import miloProfile from "@/assets/milo-profile.jpg";

export const mockMatches: Match[] = [
  {
    id: "match-1",
    profile: {
      id: "max-001",
      name: "Max",
      breed: "Golden Retriever",
      age: 2,
      bio: "Ready for tennis ball adventures!",
      photo: maxProfile,
      distance: 1.2,
      isOnline: true,
    },
    matchedAt: new Date(Date.now() - 1000 * 60 * 2), // 2 minutes ago
    isNewMatch: true,
    hasUnreadMessages: false,
    messageCount: 0,
    status: 'new',
  },
  {
    id: "match-2",
    profile: {
      id: "luna-002",
      name: "Luna",
      breed: "Labrador",
      age: 3,
      bio: "Water baby seeking swimming buddy!",
      photo: bellaProfile,
      distance: 0.8,
      isOnline: true,
    },
    matchedAt: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    isNewMatch: false,
    hasUnreadMessages: true,
    messageCount: 5,
    status: 'chatting',
  },
  {
    id: "match-3",
    profile: {
      id: "charlie-003",
      name: "Charlie",
      breed: "Beagle",
      age: 1,
      bio: "Puppy energy and treats please!",
      photo: charlieProfile,
      distance: 2.1,
      isOnline: false,
      lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    },
    matchedAt: new Date(Date.now() - 1000 * 60 * 60 * 3), // 3 hours ago
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
    isNewMatch: false,
    hasUnreadMessages: false,
    messageCount: 12,
    status: 'playdate_scheduled',
    playdateInfo: {
      scheduledFor: new Date(Date.now() + 1000 * 60 * 60 * 24), // Tomorrow
      location: "Central Park Dog Run",
      status: 'confirmed',
    },
  },
  {
    id: "match-4",
    profile: {
      id: "rex-004",
      name: "Rex",
      breed: "German Shepherd",
      age: 4,
      bio: "Loyal companion seeking hiking buddy",
      photo: rexProfile,
      distance: 3.5,
      isOnline: false,
      lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    },
    matchedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
    isNewMatch: false,
    hasUnreadMessages: false,
    messageCount: 3,
    status: 'inactive',
  },
  {
    id: "match-5",
    profile: {
      id: "milo-005",
      name: "Milo",
      breed: "French Bulldog",
      age: 2,
      bio: "City pup looking for adventures",
      photo: miloProfile,
      distance: 1.8,
      isOnline: false,
      lastSeen: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
    },
    matchedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
    lastMessageAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6), // 6 days ago
    isNewMatch: false,
    hasUnreadMessages: false,
    messageCount: 8,
    status: 'super_like',
    isSuperLike: true,
  },
];

export const mockMatchStats: MatchStats = {
  newMatches: 12,
  totalMatches: 48,
  scheduledPlaydates: 8,
};