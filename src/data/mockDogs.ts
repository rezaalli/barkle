import { DogProfile } from "@/types/dog";
import maxProfile from "@/assets/max-profile.jpg";
import bellaProfile from "@/assets/bella-profile.jpg";
import dogPlaying from "@/assets/dog-playing.jpg";
import dogSleeping from "@/assets/dog-sleeping.jpg";

export const mockDogs: DogProfile[] = [
  {
    id: "max-001",
    name: "Max",
    age: 2,
    breed: "Golden Retriever",
    bio: "I'm a ball-obsessed goofball who loves making new friends! I'll bring the tennis balls if you bring the treats!",
    photos: [maxProfile, dogPlaying, dogSleeping, maxProfile],
    distance: 1.2,
    energyLevel: "high",
    size: "large",
    traits: ["Loves water", "Friendly with all dogs", "Fetch enthusiast", "Treat motivated"],
    favoriteTreats: "Chicken jerky, peanut butter",
    isVerified: true,
    ownerId: "owner-001"
  },
  {
    id: "bella-002", 
    name: "Bella",
    age: 4,
    breed: "Labrador Mix",
    bio: "Sweet, gentle girl who loves cuddles and long walks. Looking for calm friends to explore the neighborhood with!",
    photos: [bellaProfile, dogSleeping, bellaProfile, dogPlaying],
    distance: 0.8,
    energyLevel: "medium",
    size: "medium",
    traits: ["Great with kids", "Loves walks", "Gentle player", "Food motivated"],
    favoriteTreats: "Carrots, training treats",
    isVerified: true,
    ownerId: "owner-002"
  },
  {
    id: "charlie-003",
    name: "Charlie", 
    age: 1,
    breed: "Border Collie",
    bio: "Energetic puppy looking for playmates who can keep up! I love agility training and brain games.",
    photos: [maxProfile, dogPlaying, dogSleeping, bellaProfile],
    distance: 2.5,
    energyLevel: "high",
    size: "medium", 
    traits: ["Super smart", "Agility lover", "Needs mental stimulation", "Puppy energy"],
    favoriteTreats: "Puzzle treats, cheese",
    isVerified: true,
    ownerId: "owner-003"
  }
];