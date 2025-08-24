import { useState } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterOptions) => void;
}

export interface FilterOptions {
  distance: number;
  breedSizes: string[];
  ages: string[];
  energyLevels: string[];
}

const breedSizeOptions = ['Small', 'Medium', 'Large', 'All Sizes'];
const ageOptions = ['Puppy (< 1 year)', 'Young (1-3 years)', 'Adult (4-8 years)', 'Senior (9+ years)'];
const energyLevelOptions = ['Low', 'Medium', 'High', 'Any'];

export const FilterModal = ({ isOpen, onClose, onApplyFilters }: FilterModalProps) => {
  const [distance, setDistance] = useState(15);
  const [selectedBreedSizes, setSelectedBreedSizes] = useState<string[]>(['Medium']);
  const [selectedAges, setSelectedAges] = useState<string[]>(['Puppy (< 1 year)']);
  const [selectedEnergyLevels, setSelectedEnergyLevels] = useState<string[]>(['High']);

  const toggleSelection = (item: string, selectedItems: string[], setSelectedItems: (items: string[]) => void) => {
    if (selectedItems.includes(item)) {
      setSelectedItems(selectedItems.filter(i => i !== item));
    } else {
      setSelectedItems([...selectedItems, item]);
    }
  };

  const handleApply = () => {
    onApplyFilters({
      distance,
      breedSizes: selectedBreedSizes,
      ages: selectedAges,
      energyLevels: selectedEnergyLevels
    });
    onClose();
  };

  const handleReset = () => {
    setDistance(15);
    setSelectedBreedSizes([]);
    setSelectedAges([]);
    setSelectedEnergyLevels([]);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50">
      <div className="absolute bottom-0 left-0 right-0 bg-card rounded-t-2xl max-w-md mx-auto">
        <div className="p-5">
          <div className="flex justify-between items-center mb-5">
            <h3 className="text-xl font-bold text-foreground">Filters</h3>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-5 h-5" />
            </Button>
          </div>
          
          {/* Distance Filter */}
          <div className="mb-6">
            <h4 className="text-base font-semibold text-foreground mb-3">Distance</h4>
            <input 
              type="range" 
              min="1" 
              max="50" 
              value={distance}
              onChange={(e) => setDistance(parseInt(e.target.value))}
              className="w-full h-2 bg-muted rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>1 mile</span>
              <span>{distance} miles</span>
              <span>50 miles</span>
            </div>
          </div>
          
          {/* Breed Size Filter */}
          <div className="mb-6">
            <h4 className="text-base font-semibold text-foreground mb-3">Breed Size</h4>
            <div className="flex flex-wrap gap-2">
              {breedSizeOptions.map((size) => (
                <Button
                  key={size}
                  variant={selectedBreedSizes.includes(size) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleSelection(size, selectedBreedSizes, setSelectedBreedSizes)}
                  className="text-sm"
                >
                  {size}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Age Filter */}
          <div className="mb-6">
            <h4 className="text-base font-semibold text-foreground mb-3">Age</h4>
            <div className="flex flex-wrap gap-2">
              {ageOptions.map((age) => (
                <Button
                  key={age}
                  variant={selectedAges.includes(age) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleSelection(age, selectedAges, setSelectedAges)}
                  className="text-sm"
                >
                  {age}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Energy Level Filter */}
          <div className="mb-6">
            <h4 className="text-base font-semibold text-foreground mb-3">Energy Level</h4>
            <div className="flex flex-wrap gap-2">
              {energyLevelOptions.map((level) => (
                <Button
                  key={level}
                  variant={selectedEnergyLevels.includes(level) ? "default" : "outline"}
                  size="sm"
                  onClick={() => toggleSelection(level, selectedEnergyLevels, setSelectedEnergyLevels)}
                  className="text-sm"
                >
                  {level}
                </Button>
              ))}
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-3">
            <Button variant="outline" onClick={handleReset} className="flex-1">
              Reset All
            </Button>
            <Button onClick={handleApply} className="flex-1 bg-primary hover:bg-primary/90">
              Apply Filters
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};