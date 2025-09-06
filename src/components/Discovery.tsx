import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { X, Heart, Star, SlidersHorizontal, MessageCircle, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SwipeCardAdapter } from "./SwipeCardAdapter";
import { AdvancedFiltersModal, FilterState } from "./premium/AdvancedFiltersModal";
import { PaywallModal } from "./premium/PaywallModal";
import { MatchModal } from "./MatchModal";
import { BottomNavigation } from "./BottomNavigation";
import { PullToRefresh } from "./PullToRefresh";
import { AuthDebugBadge } from "./AuthDebugBadge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { usePremium } from "@/hooks/usePremium";
import { useDiscovery } from "@/hooks/useDiscovery";
import { useSwipe } from "@/hooks/useMatches";
import { useDogs } from "@/hooks/useDogs";
import { useSwipeGestures } from "@/hooks/useSwipeGestures";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import buddyAvatar from "@/assets/buddy-avatar.jpg";

export const Discovery = () => {
  const { user, isPremium, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { dogs: discoverableDogs, loading: discoveryLoading, refreshDogs, error: discoveryError } = useDiscovery();
  const { dogs: userDogs, loading: dogsLoading } = useDogs();
  const { swipeOnDog } = useSwipe();
  const [currentDogIndex, setCurrentDogIndex] = useState(0);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showPaywallModal, setShowPaywallModal] = useState(false);
  const [showMatchModal, setShowMatchModal] = useState(false);
  const [matchedDog, setMatchedDog] = useState<any>(null);
  const [swipeDirection, setSwipeDirection] = useState<string>('');
  const [swipeLoading, setSwipeLoading] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    ageRange: [0, 15],
    distance: 25
  });
  
  const currentDog = discoverableDogs[currentDogIndex];
  const nextDog = discoverableDogs[currentDogIndex + 1];

  // Swipe gesture handlers
  const { swipeState, swipeHandlers } = useSwipeGestures({
    onSwipeLeft: () => handleSwipe('dislike'),
    onSwipeRight: () => handleSwipe('like'),
    onSwipeUp: () => handleSwipe('super_like'),
    threshold: 75,
    preventDefaultTouchmoveEvent: true,
  });

  // Show auth gate inline instead of redirecting
  const showAuthGate = !authLoading && !user;

  // Note: No redirect when user has no dogs; we show an inline empty state instead

  const handleSwipe = async (action: 'like' | 'dislike' | 'super_like') => {
    if (!currentDog || !userDogs[0] || swipeLoading) return;

    setSwipeLoading(true);

    // Animate swipe
    const direction = action === 'like' || action === 'super_like' ? 'right' : 'left';
    setSwipeDirection(direction);

    try {
      // Record the swipe action
      const { data, error } = await swipeOnDog(
        userDogs[0].id, // Use first user dog for simplicity
        currentDog.id,
        action
      );

      if (error) {
        toast.error(error);
        setSwipeDirection('');
        setSwipeLoading(false);
        return;
      }

      // Check for match after swipe
      if (action === 'like' || action === 'super_like') {
        // Small delay to simulate match checking
        setTimeout(async () => {
          // Check if we got a match by looking for matches involving both dogs
          const { data: matchData, error: matchError } = await supabase
            .from('matches')
            .select('*')
            .or(`and(dog_1_id.eq.${userDogs[0].id},dog_2_id.eq.${currentDog.id}),and(dog_1_id.eq.${currentDog.id},dog_2_id.eq.${userDogs[0].id})`)
            .single();

          if (!matchError && matchData) {
            // We have a match!
            setMatchedDog(currentDog);
            setShowMatchModal(true);
          } else {
            // No match yet
            toast.success(action === 'super_like' ? "Super Like Sent! ⭐" : "Like Sent! 💖", {
              description: `${currentDog.name} will be notified!`
            });
          }
        }, 500);
      }

      // Move to next dog after animation
      setTimeout(() => {
        setSwipeDirection('');
        setCurrentDogIndex(prev => prev + 1);
        setSwipeLoading(false);
      }, 300);

    } catch (err) {
      console.error('Swipe error:', err);
      toast.error('Failed to record swipe');
      setSwipeDirection('');
      setSwipeLoading(false);
    }
  };

  const handleApplyFilters = (newFilters: FilterState) => {
    if (!isPremium) {
      setShowPaywallModal(true);
      return;
    }
    
    setFilters(newFilters);
    setShowFilterModal(false);
    
    toast.success("Advanced Filters Applied", {
      description: "Finding pups that match your detailed preferences!"
    });
    
    // Refresh with new filters
    refreshDogs();
  };

  const handleFilterClick = () => {
    if (!isPremium) {
      setShowPaywallModal(true);
      return;
    }
    setShowFilterModal(true);
  };

  const handleSendMessage = () => {
    setShowMatchModal(false);
    toast.success("Message Sent! 📩", {
      description: `Your message to ${matchedDog?.name} has been sent!`
    });
    // Navigate to chat - we'll need to create the match ID logic
    navigate(`/matches`);
  };

  const handleKeepSwiping = () => {
    setShowMatchModal(false);
  };

  // Reset to beginning if we run out of dogs
  useEffect(() => {
    if (currentDogIndex >= discoverableDogs.length && discoverableDogs.length > 0) {
      toast.success("That's everyone! 🎉", {
        description: "Check back later for new pups in your area."
      });
      refreshDogs();
      setCurrentDogIndex(0);
    }
  }, [currentDogIndex, discoverableDogs.length, refreshDogs]);

  if (showAuthGate) {
    return (
      <div className="max-w-md mx-auto bg-background min-h-screen flex items-center justify-center p-4 pb-20">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Sign in to discover dogs</h2>
          <p className="text-muted-foreground mb-6">Connect with other dog owners in your area</p>
          <Button onClick={() => navigate('/auth')} className="w-full">
            Go to Sign In
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (authLoading || dogsLoading || discoveryLoading) {
    return (
      <div className="max-w-md mx-auto bg-background min-h-screen relative">
        <div className="flex items-center justify-center h-screen pb-20">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  // Inline empty state when user has no dogs
  if (!dogsLoading && user && userDogs.length === 0) {
    return (
      <div className="max-w-md mx-auto bg-background min-h-screen flex items-center justify-center p-4 pb-20 relative">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Create your dog profile</h2>
          <p className="text-muted-foreground mb-6">Add your pup to start discovering matches.</p>
          <Button onClick={() => navigate('/dog-editor')} className="w-full">
            Create Dog Profile
          </Button>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (discoveryError) {
    return (
      <div className="max-w-md mx-auto bg-background min-h-screen relative">
        <div className="flex items-center justify-center h-screen pb-20">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">We hit a snag</h2>
            <p className="text-muted-foreground mb-4">{discoveryError}</p>
            <Button onClick={refreshDogs}>Try again</Button>
          </div>
        </div>
        <BottomNavigation />
      </div>
    );
  }

  if (!currentDog) {
    return (
      <div className="max-w-md mx-auto bg-background min-h-screen relative">
        {/* Header */}
        <header className="px-4 py-3 bg-card border-b border-border flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center">
            <img src={buddyAvatar} alt="Your dog profile" className="w-10 h-10 rounded-full object-cover border-2 border-primary" />
            <h1 className="text-xl font-bold text-foreground ml-2">Barkle</h1>
          </div>
          <div className="flex space-x-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleFilterClick}
              className={`rounded-full ${isPremium ? 'text-primary' : ''}`}
            >
              <SlidersHorizontal className="w-5 h-5" />
              {isPremium && <Crown className="h-3 w-3 absolute -top-1 -right-1" />}
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full relative">
              <MessageCircle className="w-5 h-5" />
            </Button>
          </div>
        </header>
        
        <div className="flex items-center justify-center h-[calc(100vh-140px)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-foreground mb-2">No more pups nearby!</h2>
            <p className="text-muted-foreground mb-4">Try adjusting your filters or check back later.</p>
            <Button onClick={refreshDogs}>
              Refresh
            </Button>
          </div>
        </div>
        <BottomNavigation />
      </div>
    );
  }
  return (
    <PullToRefresh onRefresh={refreshDogs}>
      <AuthDebugBadge />
      <div className="max-w-md mx-auto bg-background min-h-screen relative">
        {/* Header */}
        <header className="px-4 py-3 bg-card border-b border-border flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center">
            <img src={buddyAvatar} alt="Your dog profile" className="w-10 h-10 rounded-full object-cover border-2 border-primary" />
            <h1 className="text-xl font-bold text-foreground ml-2">Barkle</h1>
          </div>
          <div className="flex space-x-3">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleFilterClick}
              className={`rounded-full ${isPremium ? 'text-primary' : ''}`}
            >
              <SlidersHorizontal className="w-5 h-5" />
              {isPremium && <Crown className="w-3 h-3 absolute -top-1 -right-1" />}
            </Button>
            <Button variant="ghost" size="icon" className="rounded-full relative">
              <MessageCircle className="w-5 h-5" />
            </Button>
          </div>
        </header>

        {/* Main Swipe Area */}
        <main className="relative h-[calc(100vh-220px)] overflow-hidden">
          {/* Current Card */}
          <div 
            className={`
              absolute inset-0 p-4 transition-transform duration-300 ease-out select-none
              ${swipeDirection === 'left' ? 'transform translate-x-[-150%] rotate-[-15deg]' : 
                swipeDirection === 'right' ? 'transform translate-x-[150%] rotate-[15deg]' : 
                swipeDirection === 'up' ? 'transform translate-y-[-150%] rotate-[5deg]' : ''}
              ${swipeState.isDragging ? `transform translate-x-[${swipeState.deltaX}px] translate-y-[${swipeState.deltaY}px] rotate-[${swipeState.deltaX * 0.1}deg]` : ''}
            `}
            {...swipeHandlers}
          >
            <SwipeCardAdapter dog={currentDog} />
            
            {/* Swipe Feedback Overlays */}
            {swipeState.isDragging && (
              <>
                {swipeState.deltaX > 50 && (
                  <div className="absolute inset-0 bg-green-500/20 rounded-2xl flex items-center justify-center">
                    <div className="bg-green-500 text-white rounded-full p-4">
                      <Heart className="w-8 h-8" />
                    </div>
                  </div>
                )}
                {swipeState.deltaX < -50 && (
                  <div className="absolute inset-0 bg-red-500/20 rounded-2xl flex items-center justify-center">
                    <div className="bg-red-500 text-white rounded-full p-4">
                      <X className="w-8 h-8" />
                    </div>
                  </div>
                )}
                {swipeState.deltaY < -50 && (
                  <div className="absolute inset-0 bg-blue-500/20 rounded-2xl flex items-center justify-center">
                    <div className="bg-blue-500 text-white rounded-full p-4">
                      <Star className="w-8 h-8" />
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
          
          {/* Next Card (Partially Visible) */}
          {nextDog && (
            <div className="absolute inset-0 p-4 scale-95 opacity-50 z-0">
              <SwipeCardAdapter dog={nextDog} />
            </div>
          )}
          
          {/* Swipe Action Buttons */}
          <div className="absolute bottom-8 left-0 right-0 flex justify-center space-x-6 z-10">
            <Button 
              size="icon" 
              onClick={() => handleSwipe('dislike')} 
              className="bg-card hover:bg-accent rounded-full w-14 h-14 border border-border shadow-lg touch-manipulation"
              disabled={swipeLoading}
            >
              <X className="text-red-500 text-2xl" />
            </Button>
            
            <Button 
              size="icon" 
              onClick={() => handleSwipe('like')} 
              className="bg-card hover:bg-accent rounded-full w-16 h-16 border border-border shadow-lg touch-manipulation"
              disabled={swipeLoading}
            >
              <Heart className="text-primary text-3xl" />
            </Button>
            
            <Button 
              size="icon" 
              onClick={() => handleSwipe('super_like')} 
              className="bg-card hover:bg-accent rounded-full w-14 h-14 border border-border shadow-lg touch-manipulation"
              disabled={swipeLoading}
            >
              <Star className="text-blue-500 text-2xl" />
            </Button>
          </div>
        </main>

        <BottomNavigation />

        <AdvancedFiltersModal 
          isOpen={showFilterModal} 
          onClose={() => setShowFilterModal(false)} 
          onApplyFilters={handleApplyFilters}
          currentFilters={filters}
        />
        
        <PaywallModal 
          isOpen={showPaywallModal}
          onClose={() => setShowPaywallModal(false)}
          feature="Advanced Filters"
        />

        <MatchModal isOpen={showMatchModal} matchedDog={matchedDog} onSendMessage={handleSendMessage} onKeepSwiping={handleKeepSwiping} />
      </div>
    </PullToRefresh>
  );
};