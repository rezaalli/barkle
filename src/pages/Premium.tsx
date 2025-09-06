import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PremiumDashboard } from '@/components/premium/PremiumDashboard';
import { WhoLikedYouTab } from '@/components/premium/WhoLikedYouTab';
import { AdvancedFiltersModal } from '@/components/premium/AdvancedFiltersModal';
import { MobileHeader } from '@/components/MobileHeader';
import { BottomNavigation } from '@/components/BottomNavigation';
import { Crown, Eye, Filter, Gift } from 'lucide-react';
import { useState } from 'react';
import { FilterState } from '@/components/premium/AdvancedFiltersModal';

const PremiumPage = () => {
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    ageRange: [0, 15],
    distance: 25
  });

  const handleApplyFilters = (newFilters: FilterState) => {
    setFilters(newFilters);
    // TODO: Apply filters to discovery
    console.log('Applied filters:', newFilters);
  };

  return (
    <div className="min-h-screen bg-background">
      <MobileHeader title="Premium" />
      
      <div className="pb-20 pt-16">
        <div className="max-w-md mx-auto p-4">
          <Tabs defaultValue="dashboard" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="dashboard" className="flex items-center gap-1">
                <Crown className="h-3 w-3" />
                <span className="hidden sm:inline">Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="liked" className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                <span className="hidden sm:inline">Liked You</span>
              </TabsTrigger>
              <TabsTrigger value="perks" className="flex items-center gap-1">
                <Gift className="h-3 w-3" />
                <span className="hidden sm:inline">Perks</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="dashboard">
              <PremiumDashboard />
            </TabsContent>

            <TabsContent value="liked">
              <WhoLikedYouTab />
            </TabsContent>

            <TabsContent value="perks">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">Premium Features</h2>
                </div>
                
                <div className="grid gap-3">
                  <div className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Filter className="h-5 w-5 text-primary" />
                        <div>
                          <h3 className="font-medium">Advanced Filters</h3>
                          <p className="text-sm text-muted-foreground">Filter by breed, age, size & more</p>
                        </div>
                      </div>
                      <button 
                        onClick={() => setShowFilters(true)}
                        className="text-primary text-sm font-medium"
                      >
                        Configure
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <AdvancedFiltersModal 
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        onApplyFilters={handleApplyFilters}
        currentFilters={filters}
      />
      
      <BottomNavigation />
    </div>
  );
};

export default PremiumPage;