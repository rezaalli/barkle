import { useState } from "react";

interface GenderSelectorProps {
  value: string;
  onChange: (value: string) => void;
}

export const GenderSelector = ({ value, onChange }: GenderSelectorProps) => {
  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-foreground mb-2">
        Gender <span className="text-primary">*</span>
      </label>
      <div className="flex space-x-4">
        <label 
          className={`flex-1 flex items-center justify-center px-4 py-3 border rounded-lg cursor-pointer transition-colors ${
            value === 'male' 
              ? 'bg-primary text-primary-foreground border-primary' 
              : 'bg-card border-border hover:bg-accent'
          }`}
        >
          <input 
            type="radio" 
            name="gender" 
            value="male" 
            className="sr-only"
            checked={value === 'male'}
            onChange={(e) => onChange(e.target.value)}
          />
          <span className="text-2xl mr-2">♂</span>
          <span className="font-medium">Male</span>
        </label>
        <label 
          className={`flex-1 flex items-center justify-center px-4 py-3 border rounded-lg cursor-pointer transition-colors ${
            value === 'female' 
              ? 'bg-primary text-primary-foreground border-primary' 
              : 'bg-card border-border hover:bg-accent'
          }`}
        >
          <input 
            type="radio" 
            name="gender" 
            value="female" 
            className="sr-only"
            checked={value === 'female'}
            onChange={(e) => onChange(e.target.value)}
          />
          <span className="text-2xl mr-2">♀</span>
          <span className="font-medium">Female</span>
        </label>
      </div>
    </div>
  );
};