import { useState } from "react";
import { X, ChevronRight } from "lucide-react";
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
  ageRange: [number, number];
  energyLevels: string[];
  verifiedOnly: boolean;
  socializedDogs: boolean;
}

const breedSizeOptions = ['Small', 'Medium', 'Large', 'All Sizes'];
const energyLevelOptions = ['Low', 'Medium', 'High', 'Any'];

export const FilterModal = ({ isOpen, onClose, onApplyFilters }: FilterModalProps) => {
  const [distance, setDistance] = useState([15]);
  const [selectedBreedSizes, setSelectedBreedSizes] = useState<string[]>(['Medium']);
  const [ageRange, setAgeRange] = useState<[number, number]>([0, 15]);
  const [selectedEnergyLevels, setSelectedEnergyLevels] = useState<string[]>(['High']);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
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
      ageRange,
      energyLevels: selectedEnergyLevels,
      verifiedOnly,
      socializedDogs
    });
    onClose();
  };

  const handleReset = () => {
    setDistance([15]);
    setSelectedBreedSizes([]);
    setAgeRange([0, 15]);
    setSelectedEnergyLevels([]);
    setVerifiedOnly(false);
    setSocializedDogs(true);
  };

  const getAgeLabel = (age: number) => {
    if (age === 0) return 'Puppy';
    if (age === 15) return '15+';
    return `${age}`;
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
                {/* Breed Size Selection */}
                <div className="px-4 py-4 border-b border-border">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Dog size you want to meet</p>
                      <p className="font-medium">
                        {selectedBreedSizes.length > 0 ? selectedBreedSizes.join(', ') : 'Any size'}
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground" />
                  </div>
                </div>

                {/* Age Range */}
                <div className="px-4 py-6 border-b border-border">
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-1">Age</p>
                    <p className="font-medium">
                      Between {getAgeLabel(ageRange[0])} and {getAgeLabel(ageRange[1])}
                    </p>
                  </div>
                  <div className="px-2">
                    <Slider
                      value={ageRange}
                      onValueChange={(value) => setAgeRange(value as [number, number])}
                      max={15}
                      min={0}
                      step={1}
                      className="w-full"
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mt-2 px-2">
                    <span>Puppy</span>
                    <span>15+ years</span>
                  </div>
                </div>

                {/* Distance */}
                <div className="px-4 py-6 border-b border-border">
                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-1">Distance</p>
                    <p className="font-medium">Up to {distance[0]} miles away</p>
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
                  <div className="flex justify-between text-xs text-muted-foreground mt-2 px-2">
                    <span>1 mile</span>
                    <span>50+ miles</span>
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