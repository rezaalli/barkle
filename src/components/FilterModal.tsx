import { useState } from "react";
import { X, ChevronRight, Bed, Zap, Star, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterOptions) => void;
}

export interface FilterOptions {
  distance: number;
  breedSizes: string[];
  ageGroups: string[];
  energyLevels: string[];
  verifiedOnly: boolean;
  socializedDogs: boolean;
}

const breedSizeOptions = ['Small (Under 25 lbs)', 'Medium (25-60 lbs)', 'Large (60+ lbs)', 'All Sizes'];
const ageOptions = ['Puppy (< 1 year)', 'Young (1-3 years)', 'Adult (4-8 years)', 'Senior (9+ years)'];
const energyLevelOptions = ['Low', 'Medium', 'High', 'Any'];

export const FilterModal = ({ isOpen, onClose, onApplyFilters }: FilterModalProps) => {
  const [distance, setDistance] = useState([15]);
  const [selectedBreedSizes, setSelectedBreedSizes] = useState<string[]>(['Medium (25-60 lbs)']);
  const [selectedAgeGroups, setSelectedAgeGroups] = useState<string[]>(['Puppy (< 1 year)']);
  const [selectedEnergyLevels, setSelectedEnergyLevels] = useState<string[]>(['High']);
  const [verifiedOnly, setVerifiedOnly] = useState(true);
  const [socializedDogs, setSocializedDogs] = useState(true);

  const toggleSelection = (item: string, selectedItems: string[], setSelectedItems: (items: string[]) => void) => {
    if (selectedItems.includes(item)) {
      setSelectedItems(selectedItems.filter(i => i !== item));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const handleApply = () => {
    onApplyFilters({
      distance: distance[0],
      breedSizes: selectedBreedSizes,
      ageGroups: selectedAgeGroups,
      energyLevels: selectedEnergyLevels,
      verifiedOnly,
      socializedDogs
    });
    onClose();
  };

  const handleReset = () => {
    setDistance([15]);
    setSelectedBreedSizes([]);
    setSelectedAgeGroups([]);
    setSelectedEnergyLevels([]);
    setVerifiedOnly(false);
    setSocializedDogs(true);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50">
      <div className="absolute top-0 left-0 right-0 bottom-0 bg-background max-w-md mx-auto">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-border">
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
            <h3 className="text-lg font-semibold">Narrow your search</h3>
            <div className="w-10" />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            <Tabs defaultValue="basic" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mx-4 mt-4">
                <TabsTrigger value="basic">Basic filters</TabsTrigger>
                <TabsTrigger value="advanced">Advanced filters</TabsTrigger>
              </TabsList>
              
              <TabsContent value="basic" className="mt-0">
                <div className="px-4 py-6 space-y-8">
                  {/* Distance */}
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold text-foreground">Distance</h3>
                      <span className="text-primary font-semibold">{distance[0]} miles</span>
                    </div>
                    <div className="px-2">
                      <Slider
                        value={distance}
                        onValueChange={(value) => setDistance(value)}
                        max={50}
                        min={1}
                        step={1}
                        className="w-full"
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>1 mi</span>
                      <span>25 mi</span>
                      <span>50 mi</span>
                    </div>
                  </div>

                  {/* Age Range */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-foreground">Age</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {ageOptions.map((age) => (
                        <button
                          key={age}
                          onClick={() => toggleSelection(age, selectedAgeGroups, setSelectedAgeGroups)}
                          className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border-2 ${
                            selectedAgeGroups.includes(age)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:bg-accent'
                          }`}
                        >
                          {age}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Size */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-foreground">Size</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {breedSizeOptions.map((size) => (
                        <button
                          key={size}
                          onClick={() => toggleSelection(size, selectedBreedSizes, setSelectedBreedSizes)}
                          className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border-2 ${
                            selectedBreedSizes.includes(size)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:bg-accent'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Energy Level */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-foreground">Energy Level</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {energyLevelOptions.map((energy) => (
                        <button
                          key={energy}
                          onClick={() => toggleSelection(energy, selectedEnergyLevels, setSelectedEnergyLevels)}
                          className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border-2 ${
                            selectedEnergyLevels.includes(energy)
                              ? 'border-primary bg-primary text-primary-foreground'
                              : 'border-border bg-background text-foreground hover:bg-accent'
                          }`}
                        >
                          <div className="flex items-center justify-center space-x-2">
                            {energy === 'Low' && <Bed className={`w-4 h-4 ${selectedEnergyLevels.includes(energy) ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                            {energy === 'Medium' && <Users className={`w-4 h-4 ${selectedEnergyLevels.includes(energy) ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                            {energy === 'High' && <Zap className={`w-4 h-4 ${selectedEnergyLevels.includes(energy) ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                            {energy === 'Any' && <Star className={`w-4 h-4 ${selectedEnergyLevels.includes(energy) ? 'text-primary-foreground' : 'text-muted-foreground'}`} />}
                            <span>{energy}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Verified Only Toggle */}
                  <div className="flex items-center justify-between py-2">
                    <div>
                      <h3 className="text-lg font-semibold text-foreground">Verified Dogs Only</h3>
                      <p className="text-sm text-muted-foreground">Show only dogs with verified owners</p>
                    </div>
                    <Switch
                      checked={verifiedOnly}
                      onCheckedChange={setVerifiedOnly}
                    />
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="advanced" className="mt-0">
                {/* Verification Toggle */}
                <div className="px-4 py-4 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium mb-1">Verified profiles only</p>
                      <p className="text-sm text-muted-foreground">
                        See people 2 years within your age if you set
                      </p>
                    </div>
                    <Switch
                      checked={verifiedOnly}
                      onCheckedChange={setVerifiedOnly}
                    />
                  </div>
                </div>

                {/* Socialization Toggle */}
                <div className="px-4 py-4 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium mb-1">Socialized with other dogs</p>
                      <p className="text-sm text-muted-foreground">What's this?</p>
                    </div>
                    <Switch
                      checked={socializedDogs}
                      onCheckedChange={setSocializedDogs}
                    />
                  </div>
                </div>

                {/* Energy Level */}
                <div className="px-4 py-4 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Energy level they prefer</p>
                      <p className="font-medium">
                        {selectedEnergyLevels.length > 0 ? selectedEnergyLevels.join(', ') : 'Any level'}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>

          {/* Bottom Actions */}
          <div className="p-4 border-t border-border bg-background">
            <div className="flex space-x-3">
              <Button variant="outline" onClick={handleReset} className="flex-1">
                Clear All
              </Button>
              <Button onClick={handleApply} className="flex-1">
                Show Results
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};