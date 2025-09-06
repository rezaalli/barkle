import { useState } from "react";
import { MapPin, Shield, Zap, Crown, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { DogProfile } from "@/types/dog";

interface SwipeCardProps {
  dog: DogProfile;
  className?: string;
  isBoosted?: boolean;
}

export const SwipeCard = ({ dog, className = "", isBoosted = false }: SwipeCardProps) => {
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const photos = dog.photos && dog.photos.length > 0 ? dog.photos : ['/placeholder.svg'];

  const nextPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev + 1) % photos.length);
  };

  const prevPhoto = () => {
    setCurrentPhotoIndex((prev) => (prev - 1 + photos.length) % photos.length);
  };

  const getEnergyColor = (energy: string) => {
    switch (energy) {
      case 'high': return 'bg-accent text-accent-foreground';
      case 'medium': return 'bg-secondary text-secondary-foreground';
      case 'low': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getEnergyLabel = (energy: string) => {
    switch (energy) {
      case 'high': return 'High Energy';
      case 'medium': return 'Medium Energy';
      case 'low': return 'Low Energy';
      default: return 'Unknown';
    }
  };

  return (
    <div className={`bg-card rounded-2xl overflow-hidden shadow-lg h-full flex flex-col ${className} ${isBoosted ? 'ring-2 ring-primary ring-offset-2' : ''}`}>
      {/* Dog Photo Gallery */}
      <div className="relative h-[60%]">
        <div className="absolute inset-0">
          <img 
            src={photos[currentPhotoIndex]} 
            alt={`${dog.name} photo ${currentPhotoIndex + 1}`}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Photo Navigation Areas */}
        <div className="absolute inset-0 flex">
          <button 
            className="w-1/2 h-full opacity-0 hover:opacity-0"
            onClick={prevPhoto}
          />
          <button 
            className="w-1/2 h-full opacity-0 hover:opacity-0"
            onClick={nextPhoto}
          />
        </div>
        
        {/* Photo Navigation Dots */}
        <div className="absolute top-3 left-0 right-0 flex justify-center space-x-1">
          {photos.map((_, index) => (
            <div 
              key={index}
              className={`h-2 rounded-full transition-all ${
                index === currentPhotoIndex 
                  ? 'w-8 bg-primary' 
                  : 'w-2 bg-white bg-opacity-70'
              }`}
            />
          ))}
        </div>
        
        {/* Boosted Badge */}
        {isBoosted && (
          <div className="absolute top-3 left-3 bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full flex items-center gap-1">
            <Star className="w-3 h-3" />
            Boosted
          </div>
        )}
        
        {/* Distance Badge */}
        {typeof dog.distance === 'number' && (
          <div className="absolute top-3 right-3 bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-full">
            <MapPin className="w-3 h-3 inline mr-1" />
            {dog.distance} miles away
          </div>
        )}
        
        {/* Verified Badge */}
        {dog.isVerified && (
          <div className={`absolute ${isBoosted ? 'top-12' : 'top-3'} left-3 bg-green-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1`}>
            <Shield className="w-3 h-3" />
            Verified
          </div>
        )}
      </div>
      
      {/* Dog Info */}
      <div className="p-4 flex-1 overflow-y-auto">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            <div>
              <h2 className="text-2xl font-bold text-foreground flex items-center gap-2">
                {dog.name}, {dog.age}
                {isBoosted && <Crown className="w-5 h-5 text-primary" />}
              </h2>
              <p className="text-muted-foreground">{dog.breed}</p>
            </div>
          </div>
          <div className={`text-sm font-bold px-3 py-1 rounded-full ${getEnergyColor(dog.energyLevel)}`}>
            <Zap className="w-3 h-3 inline mr-1" />
            {getEnergyLabel(dog.energyLevel)}
          </div>
        </div>
        
        <div className="mb-3 text-muted-foreground">
          <p className="text-sm italic">"{dog.bio}"</p>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-3">
          {dog.traits.map((trait, index) => (
            <span 
              key={index}
              className="bg-accent text-accent-foreground text-xs px-3 py-1 rounded-full"
            >
              {trait}
            </span>
          ))}
        </div>
        
        <div className="flex items-center text-sm text-muted-foreground">
          <span className="mr-1">🍖</span>
          <span>Favorite treats: {dog.favoriteTreats}</span>
        </div>
      </div>
    </div>
  );
};