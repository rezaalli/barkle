import { useState } from "react";
import buddyAvatar from "@/assets/buddy-avatar.jpg";
import maxAvatar from "@/assets/max-avatar.jpg";

interface Pet {
  id: string;
  name: string;
  breed: string;
  avatar: string;
}

interface PetSelectorProps {
  selectedPet: string | null;
  onPetSelect: (petId: string) => void;
}

const pets: Pet[] = [
  {
    id: "buddy",
    name: "Buddy", 
    breed: "Golden Retriever",
    avatar: buddyAvatar
  },
  {
    id: "max",
    name: "Max",
    breed: "Labrador", 
    avatar: maxAvatar
  }
];

export const PetSelector = ({ selectedPet, onPetSelect }: PetSelectorProps) => {
  return (
    <div className="mb-6">
      <h3 className="text-lg font-bold text-foreground mb-3">Select your pup</h3>
      <div className="flex space-x-3 overflow-x-auto pb-2">
        {pets.map((pet) => {
          const isSelected = selectedPet === pet.id;
          
          return (
            <div 
              key={pet.id}
              className={`min-w-[100px] border-2 rounded-lg p-3 text-center cursor-pointer transition-colors ${
                isSelected 
                  ? 'border-primary bg-barkle-light' 
                  : 'border-border bg-card hover:bg-accent'
              }`}
              onClick={() => onPetSelect(pet.id)}
            >
              <div className="w-12 h-12 rounded-full mx-auto mb-2 overflow-hidden">
                <img 
                  src={pet.avatar} 
                  alt={pet.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-sm font-semibold text-foreground">{pet.name}</p>
              <p className="text-xs text-muted-foreground">{pet.breed}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};