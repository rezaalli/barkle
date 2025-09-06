import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Filter, Crown, Heart, Zap, Shield, Clock, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { PaywallModal } from './premium/PaywallModal';

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterState) => void;
  currentFilters: FilterState;
}

export interface FilterState {
  // Basic filters (available to all users)
  breed?: string;
  ageRange: [number, number];
  size?: 'small' | 'medium' | 'large';
  energyLevel?: 'low' | 'medium' | 'high';
  distance?: number;
  
  // Advanced filters (premium only)
  compatibilityScore?: number;
  temperamentTags?: string[];
  playStyle?: string[];
  trainingLevel?: string;
  healthStatus?: string[];
  meetingPreferences?: string[];
  timePreferences?: string[];
  householdContext?: string[];
  exclusions?: string[];
  breedGroup?: string;
  recentlyActive?: string;
  verifiedOwnerOnly?: boolean;
  searchOutsideCity?: boolean;
}

const POPULAR_BREEDS = [
  'Labrador Retriever', 'Golden Retriever', 'German Shepherd Dog', 'Bulldog', 'Poodle',
  'Beagle', 'Rottweiler', 'Yorkshire Terrier', 'Dachshund', 'Siberian Husky', 'French Bulldog', 
  'Border Collie', 'Boston Terrier', 'Boxer', 'Chihuahua', 'Shih Tzu', 'Pomeranian', 
  'Australian Shepherd', 'Cocker Spaniel', 'Maltese'
];

const TEMPERAMENT_TAGS = [
  'Good with kids', 'Good with cats', 'Shy', 'Leash-reactive', 'Park-friendly',
  'Social butterfly', 'Independent', 'Protective', 'Calm', 'Energetic'
];

const PLAY_STYLES = [
  'Fetch', 'Chase', 'Wrestle', 'Tug', 'Sniffari', 'Swimming', 'Agility', 'Frisbee'
];

const TRAINING_LEVELS = [
  'In training', 'Basic obedience', 'Advanced/CGC', 'Therapy trained', 'Service trained'
];

const HEALTH_STATUS = [
  'Vaccines up-to-date', 'Spayed/neutered', 'Flea/tick prevention', 'Recent vet check',
  'Microchipped', 'Health insurance'
];

const MEETING_PREFERENCES = [
  'Public park', 'Dog beach', 'Coffee patio', 'Fenced yard', 'Dog park', 
  'Hiking trail', 'Pet store', 'Neighborhood walk'
];

const TIME_PREFERENCES = [
  'Mornings', 'Evenings', 'Weekends', 'Weekdays', 'Flexible schedule'
];

const HOUSEHOLD_CONTEXT = [
  'Kids at home', 'Multi-dog home', 'Cats at home', 'Apartment living', 
  'Large yard', 'Senior-friendly', 'Quiet household'
];

export const FilterModal = ({ 
  isOpen, 
  onClose, 
  onApplyFilters, 
  currentFilters 
}: FilterModalProps) => {
  const { isPremium } = useAuth();
  const [filters, setFilters] = useState<FilterState>(currentFilters);
  const [showPaywall, setShowPaywall] = useState(false);
  const [activeTab, setActiveTab] = useState('basic');

  const handleApply = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: FilterState = {
      ageRange: [0, 15],
      distance: 25,
    };
    setFilters(resetFilters);
  };

  const handleMultiSelect = (field: keyof FilterState, value: string, checked: boolean) => {
    const currentArray = (filters[field] as string[]) || [];
    const newArray = checked 
      ? [...currentArray, value]
      : currentArray.filter(item => item !== value);
    
    setFilters({ ...filters, [field]: newArray.length > 0 ? newArray : undefined });
  };

  const handleAdvancedTabClick = (tabValue: string) => {
    if (!isPremium && tabValue !== 'basic') {
      setShowPaywall(true);
      return;
    }
    setActiveTab(tabValue);
  };

  // Reset to basic tab when modal opens
  const handleModalOpen = () => {
    if (!isPremium) {
      setActiveTab('basic');
    }
  };

  const activeFiltersCount = Object.entries(filters).filter(([key, value]) => {
    if (key === 'ageRange') return value[0] !== 0 || value[1] !== 15;
    if (key === 'distance') return value !== 25;
    return value !== undefined && value !== null && !(Array.isArray(value) && value.length === 0);
  }).length;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => {
        if (open) handleModalOpen();
        else onClose();
      }}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
          <DialogHeader className="flex flex-row items-center gap-2 border-b pb-4">
            <Filter className="h-5 w-5 text-primary" />
            <DialogTitle>Filter Dogs</DialogTitle>
            {activeFiltersCount > 0 && (
              <Badge variant="default" className="ml-auto text-xs">
                {activeFiltersCount} active
              </Badge>
            )}
          </DialogHeader>

            <Tabs value={activeTab} onValueChange={(value) => {
              if (!isPremium && value !== 'basic') {
                setShowPaywall(true);
                return;
              }
              setActiveTab(value);
            }} className="flex-1">
            <TabsList className="grid w-full grid-cols-4 mb-4">
              <TabsTrigger value="basic" className="text-xs">
                <Filter className="h-3 w-3 mr-1" />
                Basic
              </TabsTrigger>
              <TabsTrigger 
                value="compatibility" 
                className="text-xs"
                onClick={() => handleAdvancedTabClick('compatibility')}
              >
                <Heart className="h-3 w-3 mr-1" />
                Match
                {!isPremium && <Lock className="h-3 w-3 ml-1" />}
              </TabsTrigger>
              <TabsTrigger 
                value="behavior" 
                className="text-xs"
                onClick={() => handleAdvancedTabClick('behavior')}
              >
                <Zap className="h-3 w-3 mr-1" />
                Behavior
                {!isPremium && <Lock className="h-3 w-3 ml-1" />}
              </TabsTrigger>
              <TabsTrigger 
                value="logistics" 
                className="text-xs"
                onClick={() => handleAdvancedTabClick('logistics')}
              >
                <Clock className="h-3 w-3 mr-1" />
                Logistics
                {!isPremium && <Lock className="h-3 w-3 ml-1" />}
              </TabsTrigger>
            </TabsList>

            <ScrollArea className="h-[60vh]">
              <TabsContent value="basic" className="space-y-6 pr-4">
                {/* Breed Filter */}
                <div className="space-y-2">
                  <Label>Breed</Label>
                  <Select 
                    value={filters.breed || undefined} 
                    onValueChange={(value) => setFilters({...filters, breed: value === 'any' ? undefined : value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Any breed" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any breed</SelectItem>
                      {POPULAR_BREEDS.map((breed) => (
                        <SelectItem key={breed} value={breed}>
                          {breed}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Age Range */}
                <div className="space-y-3">
                  <Label>Age Range: {filters.ageRange[0]} - {filters.ageRange[1]} years</Label>
                  <Slider
                    value={filters.ageRange}
                    onValueChange={(value) => setFilters({...filters, ageRange: value as [number, number]})}
                    max={15}
                    min={0}
                    step={1}
                    className="w-full"
                  />
                </div>

                {/* Size */}
                <div className="space-y-2">
                  <Label>Size</Label>
                  <Select 
                    value={filters.size || undefined} 
                    onValueChange={(value) => setFilters({...filters, size: value === 'any' ? undefined : value as any})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Any size" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any size</SelectItem>
                      <SelectItem value="small">Small (under 25 lbs)</SelectItem>
                      <SelectItem value="medium">Medium (25-60 lbs)</SelectItem>
                      <SelectItem value="large">Large (over 60 lbs)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Energy Level */}
                <div className="space-y-2">
                  <Label>Energy Level</Label>
                  <Select 
                    value={filters.energyLevel || undefined} 
                    onValueChange={(value) => setFilters({...filters, energyLevel: value === 'any' ? undefined : value as any})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Any energy level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any">Any energy level</SelectItem>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Distance */}
                <div className="space-y-3">
                  <Label>Maximum Distance: {filters.distance || 25} miles</Label>
                  <Slider
                    value={[filters.distance || 25]}
                    onValueChange={(value) => setFilters({...filters, distance: value[0]})}
                    max={100}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
              </TabsContent>

              {/* Advanced Filter Tabs */}
              <TabsContent value="compatibility" className="space-y-6 pr-4">
                {isPremium ? (
                  <>
                    <div className="flex items-center gap-2 mb-4">
                      <Crown className="h-4 w-4 text-primary" />
                      <Badge variant="default" className="text-xs">Premium</Badge>
                    </div>
                    
                    {/* Compatibility Score */}
                    <div className="space-y-3">
                      <Label>Minimum Compatibility Score: {filters.compatibilityScore || 50}%</Label>
                      <Slider
                        value={[filters.compatibilityScore || 50]}
                        onValueChange={(value) => setFilters({...filters, compatibilityScore: value[0]})}
                        max={100}
                        min={0}
                        step={5}
                        className="w-full"
                      />
                    </div>

                    {/* Temperament Tags */}
                    <div className="space-y-3">
                      <Label>Temperament</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {TEMPERAMENT_TAGS.map((tag) => (
                          <div key={tag} className="flex items-center space-x-2">
                            <Checkbox
                              id={`temperament-${tag}`}
                              checked={filters.temperamentTags?.includes(tag) || false}
                              onCheckedChange={(checked) => 
                                handleMultiSelect('temperamentTags', tag, !!checked)
                              }
                            />
                            <Label htmlFor={`temperament-${tag}`} className="text-sm">
                              {tag}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Play Style */}
                    <div className="space-y-3">
                      <Label>Play Style</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {PLAY_STYLES.map((style) => (
                          <div key={style} className="flex items-center space-x-2">
                            <Checkbox
                              id={`playstyle-${style}`}
                              checked={filters.playStyle?.includes(style) || false}
                              onCheckedChange={(checked) => 
                                handleMultiSelect('playStyle', style, !!checked)
                              }
                            />
                            <Label htmlFor={`playstyle-${style}`} className="text-sm">
                              {style}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Premium Feature</h3>
                    <p className="text-muted-foreground mb-4">
                      Advanced compatibility matching requires premium access
                    </p>
                    <Button onClick={() => setShowPaywall(true)}>
                      <Crown className="h-4 w-4 mr-2" />
                      Upgrade to Premium
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="behavior" className="space-y-6 pr-4">
                {isPremium ? (
                  <>
                    <div className="flex items-center gap-2 mb-4">
                      <Crown className="h-4 w-4 text-primary" />
                      <Badge variant="default" className="text-xs">Premium</Badge>
                    </div>

                    {/* Training Level */}
                    <div className="space-y-2">
                      <Label>Training Level</Label>
                      <Select 
                        value={filters.trainingLevel || undefined} 
                        onValueChange={(value) => setFilters({...filters, trainingLevel: value === 'any' ? undefined : value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Any training level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any training level</SelectItem>
                          {TRAINING_LEVELS.map((level) => (
                            <SelectItem key={level} value={level}>
                              {level}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Health Status */}
                    <div className="space-y-3">
                      <Label>Health & Verification</Label>
                      <div className="grid grid-cols-1 gap-2">
                        {HEALTH_STATUS.map((status) => (
                          <div key={status} className="flex items-center space-x-2">
                            <Checkbox
                              id={`health-${status}`}
                              checked={filters.healthStatus?.includes(status) || false}
                              onCheckedChange={(checked) => 
                                handleMultiSelect('healthStatus', status, !!checked)
                              }
                            />
                            <Label htmlFor={`health-${status}`} className="text-sm">
                              {status}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Household Context */}
                    <div className="space-y-3">
                      <Label>Household Context</Label>
                      <div className="grid grid-cols-1 gap-2">
                        {HOUSEHOLD_CONTEXT.map((context) => (
                          <div key={context} className="flex items-center space-x-2">
                            <Checkbox
                              id={`household-${context}`}
                              checked={filters.householdContext?.includes(context) || false}
                              onCheckedChange={(checked) => 
                                handleMultiSelect('householdContext', context, !!checked)
                              }
                            />
                            <Label htmlFor={`household-${context}`} className="text-sm">
                              {context}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Premium Feature</h3>
                    <p className="text-muted-foreground mb-4">
                      Advanced behavior and household filters require premium access
                    </p>
                    <Button onClick={() => setShowPaywall(true)}>
                      <Crown className="h-4 w-4 mr-2" />
                      Upgrade to Premium
                    </Button>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="logistics" className="space-y-6 pr-4">
                {isPremium ? (
                  <>
                    <div className="flex items-center gap-2 mb-4">
                      <Crown className="h-4 w-4 text-primary" />
                      <Badge variant="default" className="text-xs">Premium</Badge>
                    </div>

                    {/* Meeting Preferences */}
                    <div className="space-y-3">
                      <Label>Meeting Preferences</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {MEETING_PREFERENCES.map((pref) => (
                          <div key={pref} className="flex items-center space-x-2">
                            <Checkbox
                              id={`meeting-${pref}`}
                              checked={filters.meetingPreferences?.includes(pref) || false}
                              onCheckedChange={(checked) => 
                                handleMultiSelect('meetingPreferences', pref, !!checked)
                              }
                            />
                            <Label htmlFor={`meeting-${pref}`} className="text-sm">
                              {pref}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Time Preferences */}
                    <div className="space-y-3">
                      <Label>Time Preferences</Label>
                      <div className="grid grid-cols-2 gap-2">
                        {TIME_PREFERENCES.map((time) => (
                          <div key={time} className="flex items-center space-x-2">
                            <Checkbox
                              id={`time-${time}`}
                              checked={filters.timePreferences?.includes(time) || false}
                              onCheckedChange={(checked) => 
                                handleMultiSelect('timePreferences', time, !!checked)
                              }
                            />
                            <Label htmlFor={`time-${time}`} className="text-sm">
                              {time}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recently Active */}
                    <div className="space-y-2">
                      <Label>Recently Active</Label>
                      <Select 
                        value={filters.recentlyActive || undefined} 
                        onValueChange={(value) => setFilters({...filters, recentlyActive: value === 'any' ? undefined : value})}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Any time" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="any">Any time</SelectItem>
                          <SelectItem value="24h">Last 24 hours</SelectItem>
                          <SelectItem value="3d">Last 3 days</SelectItem>
                          <SelectItem value="7d">Last week</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Verified Owner Only */}
                    <div className="flex items-center space-x-2">
                      <Checkbox
                        id="verifiedOwnerOnly"
                        checked={filters.verifiedOwnerOnly || false}
                        onCheckedChange={(checked) => 
                          setFilters({...filters, verifiedOwnerOnly: checked ? true : undefined})
                        }
                      />
                      <Label htmlFor="verifiedOwnerOnly" className="text-sm">
                        <Shield className="h-4 w-4 inline mr-1" />
                        Verified owners only
                      </Label>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12">
                    <Lock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-2">Premium Feature</h3>
                    <p className="text-muted-foreground mb-4">
                      Advanced logistics and verification filters require premium access
                    </p>
                    <Button onClick={() => setShowPaywall(true)}>
                      <Crown className="h-4 w-4 mr-2" />
                      Upgrade to Premium
                    </Button>
                  </div>
                )}
              </TabsContent>
            </ScrollArea>
          </Tabs>

          <div className="flex justify-between items-center pt-4 border-t">
            <Button variant="outline" onClick={handleReset}>
              Reset All
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleApply}>
                Apply Filters
                {activeFiltersCount > 0 && (
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {activeFiltersCount}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <PaywallModal 
        isOpen={showPaywall}
        onClose={() => setShowPaywall(false)}
        feature="Advanced Filters"
      />
    </>
  );
};