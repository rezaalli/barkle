import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";

interface OptionalVaccine {
  id: string;
  name: string;
  description: string;
}

const optionalVaccines: OptionalVaccine[] = [
  {
    id: 'bordetella',
    name: 'Bordetella (Kennel Cough)',
    description: 'Great for dogs who visit dog parks'
  },
  {
    id: 'lyme',
    name: 'Lyme Disease', 
    description: 'Recommended for outdoor adventures'
  },
  {
    id: 'canine-influenza',
    name: 'Canine Influenza',
    description: 'Good for social pups'
  }
];

export const OptionalVaccinations = () => {
  const [selectedVaccines, setSelectedVaccines] = useState<string[]>([]);

  const handleVaccineToggle = (vaccineId: string) => {
    setSelectedVaccines(prev => 
      prev.includes(vaccineId)
        ? prev.filter(id => id !== vaccineId)
        : [...prev, vaccineId]
    );
  };

  return (
    <div className="mb-8">
      <h3 className="text-lg font-bold text-foreground mb-4 flex items-center">
        <span className="w-6 h-6 bg-accent text-accent-foreground rounded-full flex items-center justify-center mr-2 text-sm">+</span>
        Optional Vaccinations
      </h3>
      <p className="text-sm text-muted-foreground mb-4">
        These aren't required but help show you're extra careful about your pup's health!
      </p>
      
      <div className="space-y-3">
        {optionalVaccines.map((vaccine) => (
          <label 
            key={vaccine.id}
            className="flex items-center p-3 bg-card border border-border rounded-lg cursor-pointer hover:bg-accent transition-colors"
          >
            <Checkbox 
              checked={selectedVaccines.includes(vaccine.id)}
              onCheckedChange={() => handleVaccineToggle(vaccine.id)}
              className="mr-3"
            />
            <div className="flex-1">
              <span className="font-medium text-foreground">{vaccine.name}</span>
              <p className="text-xs text-muted-foreground">{vaccine.description}</p>
            </div>
          </label>
        ))}
      </div>
    </div>
  );
};