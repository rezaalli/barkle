import { useState, useMemo, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, SlidersHorizontal, Search, ChevronDown, Eye, Heart, Crown, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MatchCard } from "./MatchCard";
import { MatchStats } from "./MatchStats";
import { MatchFilters } from "./MatchFilters";
import { BottomNavigation } from "./BottomNavigation";
import { AuthDebugBadge } from "./AuthDebugBadge";
import { WhoLikedYouTab } from "./premium/WhoLikedYouTab";
import { useAuth } from "@/contexts/AuthContext";
import { useMatchesWithProfiles } from "@/hooks/useMatchesWithProfiles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

export const Matches = () => {
  const { user, isPremium, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<'new' | 'recent' | 'all'>('new');
  const [activeTab, setActiveTab] = useState<'matches' | 'liked'>('matches');
  const { matches, stats, loading, error, refreshMatches } = useMatchesWithProfiles();

  // Show auth gate inline instead of redirecting
  const showAuthGate = !authLoading && !user;

  const filteredMatches = useMemo(() => {
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    switch (activeFilter) {
      case 'new':
        return matches.filter(match => 
          new Date(match.created_at) > oneDayAgo
        );
      case 'recent':
        return matches.filter(match => 
          match.latest_message && 
          new Date(match.latest_message.created_at) > oneWeekAgo
        );
      case 'all':
      default:
        return matches;
    }
  }, [matches, activeFilter]);

  const handleMessage = (matchId: string) => {
    navigate(`/chat/${matchId}`);
  };

  const handleSchedulePlaydate = (matchId: string) => {
    const match = matches.find(m => m.id === matchId);
    navigate('/playdates', { 
      state: { 
        matchId, 
        dogName: match?.matched_dog.name 
      } 
    });
  };

  const handleViewPlaydate = (matchId: string) => {
    navigate('/playdates', { state: { matchId } });
  };

  const handleLoadMore = () => {
    toast.success("Loading More Matches", {
      description: "Fetching additional matches..."
    });
    refreshMatches();
  };

  if (showAuthGate) {
    return (
      <div className="max-w-md mx-auto bg-background min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Sign in to view matches</h2>
          <p className="text-muted-foreground mb-6">See your connections and start conversations</p>
          <Button onClick={() => navigate('/auth')} className="w-full">
            Go to Sign In
          </Button>
        </div>
      </div>
    );
  }

  if (authLoading || loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-foreground mb-2">Error loading matches</h2>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={refreshMatches}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      <AuthDebugBadge />
      {/* Header */}
      <header className="px-4 py-3 bg-card border-b border-border flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate("/")}
            className="mr-3"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Matches</h1>
        </div>
        <div className="flex space-x-3">
          <Button 
            variant="ghost" 
            size="icon" 
            className="rounded-full bg-muted"
            onClick={refreshMatches}
          >
            <SlidersHorizontal className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full bg-muted">
            <Search className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Stats Header */}
      <MatchStats stats={stats} />

      {/* Main Tabs */}
      <div className="px-4 pt-4">
        <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'matches' | 'liked')} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="matches" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Your Matches
            </TabsTrigger>
            <TabsTrigger value="liked" className="flex items-center gap-2">
              <Eye className="h-4 w-4" />
              Liked You
              {isPremium && <Crown className="h-3 w-3" />}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="matches" className="space-y-4">
            {/* Filter Tabs */}
            <MatchFilters 
              activeFilter={activeFilter} 
              onFilterChange={setActiveFilter} 
            />

            {/* Matches List */}
            <div className="pb-16">
              {filteredMatches.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 mx-auto mb-4 bg-muted rounded-full flex items-center justify-center">
                    <Search className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">No matches found</h3>
                  <p className="text-muted-foreground text-sm">
                    {activeFilter === 'new' && "You don't have any new matches yet."}
                    {activeFilter === 'recent' && "No recent conversations found."}
                    {activeFilter === 'all' && "Start swiping to find your pup some friends!"}
                  </p>
                  <Button 
                    className="mt-4" 
                    onClick={() => navigate('/discover')}
                  >
                    Start Discovering
                  </Button>
                </div>
              ) : (
                <>
                  {filteredMatches.map((match) => {
                    // Convert to expected format for MatchCard
                    const adaptedMatch = {
                      id: match.id,
                      profile: {
                        id: match.matched_dog.id,
                        name: match.matched_dog.name,
                        breed: match.matched_dog.breed,
                        age: match.matched_dog.age,
                        bio: match.matched_dog.bio || '',
                        photo: match.matched_dog.photos[0]?.photo_url || '',
                        distance: 0, // We'll calculate this later
                        isOnline: false, // We'll implement this later
                        lastSeen: undefined,
                      },
                      matchedAt: new Date(match.created_at),
                      lastMessageAt: match.latest_message ? new Date(match.latest_message.created_at) : undefined,
                      isNewMatch: new Date(match.created_at) > new Date(Date.now() - 24 * 60 * 60 * 1000),
                      hasUnreadMessages: match.unread_count > 0,
                      messageCount: match.unread_count,
                      status: match.has_playdate ? 'playdate_scheduled' as const : 
                              match.latest_message ? 'chatting' as const :
                              match.is_super_match ? 'super_like' as const : 'new' as const,
                      playdateInfo: match.has_playdate ? {
                        scheduledFor: new Date(),
                        location: '',
                        status: 'pending' as const
                      } : undefined,
                      isSuperLike: match.is_super_match
                    };

                    return (
                      <MatchCard
                        key={match.id}
                        match={adaptedMatch}
                        onMessage={handleMessage}
                        onSchedulePlaydate={handleSchedulePlaydate}
                        onViewPlaydate={handleViewPlaydate}
                      />
                    );
                  })}

                  {/* Load More Button */}
                  {filteredMatches.length >= 5 && (
                    <div className="text-center py-4">
                      <Button 
                        variant="ghost" 
                        onClick={handleLoadMore}
                        className="text-primary font-medium"
                      >
                        Load More Matches
                        <ChevronDown className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          </TabsContent>

          <TabsContent value="liked" className="pb-16">
            <WhoLikedYouTab />
          </TabsContent>
        </Tabs>
      </div>

      {/* Main content wrapper */}
      <main className="px-4 py-2 pb-20">
      </main>

      <BottomNavigation />
    </div>
  );
};