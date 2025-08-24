import { X, Trees, Coffee, Droplets, Star, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";

interface LocationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onShareLocation: (location: SafeLocation) => void;
}

interface SafeLocation {
  id: string;
  name: string;
  distance: string;
  features: string;
  rating: number;
  reviewCount: number;
  icon: 'park' | 'cafe' | 'water';
}

const safeLocations: SafeLocation[] = [
  {
    id: 'central-park',
    name: 'Central Park Dog Run',
    distance: '0.8 miles away',
    features: 'Highly rated • Fenced area',
    rating: 4.5,
    reviewCount: 128,
    icon: 'park'
  },
  {
    id: 'pet-cafe',
    name: 'Woofs & Wags Pet Café',
    distance: '1.2 miles away',
    features: 'Dog-friendly • Indoor',
    rating: 4.0,
    reviewCount: 86,
    icon: 'cafe'
  },
  {
    id: 'riverside',
    name: 'Riverside Dog Park',
    distance: '1.5 miles away',
    features: 'Water station • Large area',
    rating: 5.0,
    reviewCount: 204,
    icon: 'water'
  }
];

const getLocationIcon = (iconType: SafeLocation['icon']) => {
  switch (iconType) {
    case 'park': return Trees;
    case 'cafe': return Coffee;
    case 'water': return Droplets;
  }
};

const getIconColor = (iconType: SafeLocation['icon']) => {
  switch (iconType) {
    case 'park': return 'text-secondary';
    case 'cafe': return 'text-accent';
    case 'water': return 'text-primary';
  }
};

const renderStars = (rating: number) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 !== 0;
  
  for (let i = 0; i < fullStars; i++) {
    stars.push(<Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />);
  }
  
  if (hasHalfStar) {
    stars.push(<Star key="half" className="w-3 h-3 text-yellow-400" />);
  }
  
  const remainingStars = 5 - Math.ceil(rating);
  for (let i = 0; i < remainingStars; i++) {
    stars.push(<Star key={`empty-${i}`} className="w-3 h-3 text-gray-300" />);
  }
  
  return stars;
};

export const LocationsModal = ({ isOpen, onClose, onShareLocation }: LocationsModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end justify-center z-50">
      <div className="bg-card rounded-t-2xl w-full max-w-md px-5 py-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold text-foreground">Safe Meeting Spots Nearby</h3>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        <div className="space-y-3 mb-5">
          {safeLocations.map((location) => {
            const IconComponent = getLocationIcon(location.icon);
            const iconColor = getIconColor(location.icon);
            
            return (
              <div key={location.id} className="p-3 bg-card rounded-lg border border-border flex items-start">
                <div className={`w-12 h-12 rounded-lg bg-muted flex items-center justify-center mr-3 flex-shrink-0`}>
                  <IconComponent className={`${iconColor} text-xl w-6 h-6`} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-foreground">{location.name}</h4>
                  <p className="text-xs text-muted-foreground mb-1">
                    {location.distance} • {location.features}
                  </p>
                  <div className="flex items-center">
                    <div className="flex">
                      {renderStars(location.rating)}
                    </div>
                    <span className="text-xs text-muted-foreground ml-1">({location.reviewCount})</span>
                  </div>
                </div>
                <Button 
                  variant="ghost"
                  size="sm"
                  onClick={() => onShareLocation(location)}
                  className="text-primary font-medium"
                >
                  Share
                </Button>
              </div>
            );
          })}
        </div>
        
        <Button className="w-full bg-secondary hover:bg-secondary/90">
          <MapPin className="w-4 h-4 mr-2" />
          See All Nearby Locations
        </Button>
      </div>
    </div>
  );
};