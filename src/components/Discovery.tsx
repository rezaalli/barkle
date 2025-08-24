import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, Heart, Star, SlidersHorizontal, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SwipeCard } from "./SwipeCard";
import { FilterModal, FilterOptions } from "./FilterModal";
import { MatchModal } from "./MatchModal";
import { BottomNavigation } from "./BottomNavigation";
import { mockDogs } from "@/data/mockDogs";
import { DogProfile, SwipeAction } from "@/types/dog";
import { useToast } from "@/hooks/use-toast";
import buddyAvatar from "@/assets/buddy-avatar.jpg";

const filterChips = [
  { id: 'all', label: 'All' },
  { id: 'nearby', label: '< 5 miles' },
  { id: 'small', label: 'Small Breeds' },
  { id: 'puppies', label: 'Puppies' },
  { id: 'high-energy', label: 'High Energy' },
];

export const Discovery = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [dogs, setDogs] = useState<DogProfile[]>(mockDogs);
  const [currentDogIndex, setCurrentDogIndex] = useState(0);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedDog, setMatchedDog] = useState<DogProfile | null>(null);
  const [activeFilters, setActiveFilters] = useState<string[]>(['all']);
  const [swipeDirection, setSwipeDirection] = useState<string>('');
  const [activeTab, setActiveTab] = useState('discover');
  const [messageCount] = useState(3);

  const currentDog = dogs[currentDogIndex];
  const nextDog = dogs[currentDogIndex + 1];

  const handleSwipe = (action: SwipeAction['type']) => {
    if (!currentDog) return;

    // Animate swipe
    const direction = action === 'like' || action === 'superlike' ? 'right' : 'left';
    setSwipeDirection(direction);

    // Handle like action
    if (action === 'like' || action === 'superlike') {
      // 20% chance of match
      if (Math.random() < 0.2) {
        setTimeout(() => {
          setMatchedDog(currentDog);
          setShowMatchModal(true);
        }, 500);
      } else {
        toast({
          title: action === 'superlike' ? "Super Like Sent! ⭐" : "Like Sent! 💖",
          description: `${currentDog.name} will be notified!`,
        });
      }
    }

    // Move to next dog after animation
    setTimeout(() => {
      setSwipeDirection('');
      setCurrentDogIndex(prev => prev + 1);
    }, 300);
  };

  const handleFilterChipToggle = (chipId: string) => {
    if (chipId === 'all') {
      setActiveFilters(['all']);
    } else {
      setActiveFilters(prev => {
        const newFilters = prev.filter(f => f !== 'all');
        if (newFilters.includes(chipId)) {
          const filtered = newFilters.filter(f => f !== chipId);
          return filtered.length === 0 ? ['all'] : filtered;
        } else {
          return [...newFilters, chipId];
        }
      });
    }
  };

  const handleApplyFilters = (filters: FilterOptions) => {
    const filterDescription = [
      `Distance: ${filters.distance} miles`,
      filters.breedSizes.length > 0 ? `Size: ${filters.breedSizes.join(', ')}` : null,
      `Age: ${filters.ageRange[0]}-${filters.ageRange[1]} years`,
      filters.energyLevels.length > 0 ? `Energy: ${filters.energyLevels.join(', ')}` : null,
      filters.verifiedOnly ? 'Verified only' : null,
      filters.socializedDogs ? 'Socialized dogs' : null
    ].filter(Boolean).join(' • ');

    toast({
      title: "Filters Applied",
      description: filterDescription || "Finding pups that match your preferences!",
    });
    // Here you would apply the actual filtering logic
  };

  const handleSendMessage = () => {
    setShowMatchModal(false);
    toast({
      title: "Message Sent! 📩",
      description: `Your message to ${matchedDog?.name} has been sent!`,
    });
    
    // Navigate to chat
    navigate(`/chat/${matchedDog?.id}`);
  };

  const handleKeepSwiping = () => {
    setShowMatchModal(false);
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    switch (tab) {
      case 'discover':
        // Already on discover page
        break;
      case 'matches':
        navigate('/matches');
        break;
      case 'playdates':
        toast({
          title: "Coming Soon!",
          description: "Playdate management is coming soon.",
        });
        break;
      case 'profile':
        toast({
          title: "Coming Soon!",
          description: "Profile management is coming soon.",
        });
        break;
    }
  };

  // Reset to beginning if we run out of dogs
  useEffect(() => {
    if (currentDogIndex >= dogs.length) {
      setCurrentDogIndex(0);
      toast({
        title: "That's everyone! 🎉",
        description: "Check back later for new pups in your area.",
      });
    }
  }, [currentDogIndex, dogs.length, toast]);

  if (!currentDog) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">No more pups nearby!</h2>
          <p className="text-muted-foreground">Try adjusting your filters or check back later.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      {/* Header */}
      <header className="px-4 py-3 bg-card border-b border-border flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <img 
            src={buddyAvatar} 
            alt="Your dog profile" 
            className="w-10 h-10 rounded-full object-cover border-2 border-primary"
          />
          <h1 className="text-xl font-bold text-foreground ml-2">Barkle</h1>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setShowFilterModal(true)}
            className="rounded-full"
          >
            <SlidersHorizontal className="w-5 h-5" />
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className="rounded-full relative"
          >
            <MessageCircle className="w-5 h-5" />
            {messageCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {messageCount}
              </span>
            )}
          </Button>
        </div>
      </header>

      {/* Mode Info */}
      <div className="bg-card px-4 py-3 border-b border-border">
        <div className="text-center">
          <h2 className="text-lg font-bold text-foreground">Find Playmates</h2>
          <p className="text-sm text-muted-foreground">Discover new friends for your pup</p>
        </div>
      </div>

      {/* Filter Chips */}
      <div className="bg-card px-4 py-2 border-b border-border overflow-x-auto">
        <div className="flex space-x-2">
          {filterChips.map((chip) => {
            const isActive = activeFilters.includes(chip.id);
            return (
              <Button
                key={chip.id}
                variant={isActive ? "default" : "outline"}
                size="sm"
                onClick={() => handleFilterChipToggle(chip.id)}
                className="whitespace-nowrap"
              >
                {chip.label}
              </Button>
            );
          })}
        </div>
      </div>

      {/* Main Swipe Area */}
      <main className="relative h-[calc(100vh-220px)] overflow-hidden">
        {/* Current Card */}
        <div 
          className={`absolute inset-0 p-4 transition-transform duration-300 ease-out ${
            swipeDirection === 'left' ? 'transform translate-x-[-150%] rotate-[-15deg]' :
            swipeDirection === 'right' ? 'transform translate-x-[150%] rotate-[15deg]' : ''
          }`}
        >
          <SwipeCard dog={currentDog} />
        </div>
        
        {/* Next Card (Partially Visible) */}
        {nextDog && (
          <div className="absolute inset-0 p-4 transform translate-y-3 scale-[0.98] z-[-1]">
            <SwipeCard dog={nextDog} className="opacity-70" />
          </div>
        )}
        
        {/* Swipe Action Buttons */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-center space-x-6 z-10">
          <Button
            size="icon"
            onClick={() => handleSwipe('dislike')}
            className="bg-card hover:bg-accent rounded-full w-14 h-14 border border-border shadow-lg"
          >
            <X className="text-red-500 text-2xl" />
          </Button>
          
          <Button
            size="icon"
            onClick={() => handleSwipe('like')}
            className="bg-card hover:bg-accent rounded-full w-16 h-16 border border-border shadow-lg"
          >
            <Heart className="text-primary text-3xl" />
          </Button>
          
          <Button
            size="icon"
            onClick={() => handleSwipe('superlike')}
            className="bg-card hover:bg-accent rounded-full w-14 h-14 border border-border shadow-lg"
          >
            <Star className="text-blue-500 text-2xl" />
          </Button>
        </div>
      </main>

      <BottomNavigation activeTab={activeTab} onTabChange={handleTabChange} />

      <FilterModal 
        isOpen={showFilterModal}
        onClose={() => setShowFilterModal(false)}
        onApplyFilters={handleApplyFilters}
      />

      <MatchModal
        isOpen={showMatchModal}
        matchedDog={matchedDog}
        onSendMessage={handleSendMessage}
        onKeepSwiping={handleKeepSwiping}
      />
    </div>
  );
};