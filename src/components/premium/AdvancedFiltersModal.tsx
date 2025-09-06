import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Crown, Filter, X } from 'lucide-react';

interface AdvancedFiltersProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyFilters: (filters: FilterState) => void;
  currentFilters: FilterState;
}

export interface FilterState {
  breed?: string;
  ageRange: [number, number];
  size?: 'small' | 'medium' | 'large';
  energyLevel?: 'low' | 'medium' | 'high';
  isVerified?: boolean;
  hasVaccinations?: boolean;
  distance?: number;
}

const POPULAR_BREEDS = [
  'Labrador Retriever', 'Golden Retriever', 'German Shepherd', 'Bulldog', 'Poodle',
  'Beagle', 'Rottweiler', 'Yorkshire Terrier', 'Dachshund', 'Siberian Husky'
];

export const AdvancedFiltersModal = ({ 
  isOpen, 
  onClose, 
  onApplyFilters, 
  currentFilters 
}: AdvancedFiltersProps) => {
  const [filters, setFilters] = useState<FilterState>(currentFilters);

  const handleApply = () => {
    onApplyFilters(filters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: FilterState = {
      ageRange: [0, 15],
      distance: 25
    };
    setFilters(resetFilters);
  };

  const activeFiltersCount = Object.values(filters).filter(value => 
    value !== undefined && 
    value !== null && 
    !(Array.isArray(value) && value.every((v, i) => v === [0, 15][i]))
  ).length;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader className="flex flex-row items-center gap-2">
          <Crown className="h-5 w-5 text-primary" />
          <DialogTitle>Advanced Filters</DialogTitle>
          <Badge variant="default" className="ml-auto text-xs">
            Premium
          </Badge>
        </DialogHeader>

        <div className="space-y-6">
          {/* Breed Filter */}
          <div className="space-y-2">
            <Label>Breed</Label>
            <Select 
              value={filters.breed || ''} 
              onValueChange={(value) => setFilters({...filters, breed: value || undefined})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Any breed" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Any breed</SelectItem>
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

          <Separator />

          {/* Size */}
          <div className="space-y-2">
            <Label>Size</Label>
            <Select 
              value={filters.size || ''} 
              onValueChange={(value) => setFilters({...filters, size: value as any || undefined})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Any size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Any size</SelectItem>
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
              value={filters.energyLevel || ''} 
              onValueChange={(value) => setFilters({...filters, energyLevel: value as any || undefined})}
            >
              <SelectTrigger>
                <SelectValue placeholder="Any energy level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Any energy level</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Separator />

          {/* Verification Filters */}
          <div className="space-y-4">
            <Label>Verification Status</Label>
            
            <div className="flex items-center space-x-2">
              <Checkbox
                id="verified"
                checked={filters.isVerified || false}
                onCheckedChange={(checked) => 
                  setFilters({...filters, isVerified: checked ? true : undefined})
                }
              />
              <Label htmlFor="verified" className="text-sm">
                Verified owners only
              </Label>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="vaccinated"
                checked={filters.hasVaccinations || false}
                onCheckedChange={(checked) => 
                  setFilters({...filters, hasVaccinations: checked ? true : undefined})
                }
              />
              <Label htmlFor="vaccinated" className="text-sm">
                Vaccination records verified
              </Label>
            </div>
          </div>

          <Separator />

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

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={handleReset} className="flex-1">
              <X className="h-4 w-4 mr-2" />
              Reset
            </Button>
            <Button onClick={handleApply} className="flex-1">
              <Filter className="h-4 w-4 mr-2" />
              Apply Filters
              {activeFiltersCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {activeFiltersCount}
                </Badge>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};