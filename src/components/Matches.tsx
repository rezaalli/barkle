import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, SlidersHorizontal, Search, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MatchCard } from "./MatchCard";
import { MatchStats } from "./MatchStats";
import { MatchFilters } from "./MatchFilters";
import { BottomNavigation } from "./BottomNavigation";
import { mockMatches, mockMatchStats } from "@/data/mockMatches";
import { Match } from "@/types/match";
import { useToast } from "@/hooks/use-toast";

export const Matches = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeFilter, setActiveFilter] = useState<'new' | 'recent' | 'all'>('new');
  const [matches] = useState<Match[]>(mockMatches);

  const filteredMatches = useMemo(() => {
    switch (activeFilter) {
      case 'new':
        return matches.filter(match => match.isNewMatch);
      case 'recent':
        return matches.filter(match => 
          match.lastMessageAt && 
          (Date.now() - match.lastMessageAt.getTime()) < 1000 * 60 * 60 * 24 * 7 // Last week
        );
      case 'all':
      default:
        return matches;
    }
  }, [matches, activeFilter]);

  const handleMessage = (matchId: string) => {
    const match = matches.find(m => m.id === matchId);
    if (match) {
      navigate(`/chat/${matchId}`);
    }
  };

  const handleSchedulePlaydate = (matchId: string) => {
    const match = matches.find(m => m.id === matchId);
    toast({
      title: "Playdate Scheduling",
      description: `Opening playdate scheduler for ${match?.profile.name}...`,
    });
  };

  const handleViewPlaydate = (matchId: string) => {
    const match = matches.find(m => m.id === matchId);
    toast({
      title: "Playdate Details",
      description: `Viewing playdate details for ${match?.profile.name}...`,
    });
  };

  const handleLoadMore = () => {
    toast({
      title: "Loading More Matches",
      description: "Fetching additional matches...",
    });
  };

  return (
    <div className="max-w-md mx-auto bg-background min-h-screen relative">
      {/* Header */}
      <header className="px-4 py-3 bg-card border-b border-border flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center">
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => navigate("/discover")}
            className="mr-3"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-xl font-bold text-foreground">Matches</h1>
        </div>
        <div className="flex space-x-3">
          <Button variant="ghost" size="icon" className="rounded-full bg-muted">
            <SlidersHorizontal className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full bg-muted">
            <Search className="w-4 h-4" />
          </Button>
        </div>
      </header>

      {/* Stats Header */}
      <MatchStats stats={mockMatchStats} />

      {/* Filter Tabs */}
      <MatchFilters 
        activeFilter={activeFilter} 
        onFilterChange={setActiveFilter} 
      />

      {/* Matches List */}
      <main className="px-4 py-2 pb-20">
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
          </div>
        ) : (
          <>
            {filteredMatches.map((match) => (
              <MatchCard
                key={match.id}
                match={match}
                onMessage={handleMessage}
                onSchedulePlaydate={handleSchedulePlaydate}
                onViewPlaydate={handleViewPlaydate}
              />
            ))}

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
      </main>

      <BottomNavigation activeTab="matches" onTabChange={(tab) => {
        if (tab === 'discover') navigate('/discover');
        if (tab === 'playdates') toast({ title: "Coming Soon!", description: "Playdate management is coming soon." });
        if (tab === 'profile') toast({ title: "Coming Soon!", description: "Profile management is coming soon." });
      }} />
    </div>
  );
};